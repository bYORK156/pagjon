-- =============================================================================
-- PAJKOM — Schéma SQL PostgreSQL / Supabase (MVP v1.0)
-- À exécuter dans l'éditeur SQL de votre projet Supabase.
-- =============================================================================

-- Extensions pour la recherche insensible aux accents et aux fautes légères
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- -----------------------------------------------------------------------------
-- 1. Table des Catégories
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL,
  name_km TEXT, -- Prévu pour le Shikomor (V2)
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pro', 'annonce', 'entraide')),
  icon_name TEXT NOT NULL, -- Nom d'icône Lucide (ex: 'Wrench', 'Stethoscope')
  color_hex TEXT NOT NULL DEFAULT '#15803D',
  display_order INT NOT NULL DEFAULT 0
);

-- -----------------------------------------------------------------------------
-- 2. Table des Localités (Îles & Villes)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.locations (
  id SERIAL PRIMARY KEY,
  island TEXT NOT NULL CHECK (island IN ('ngazidja', 'ndzuwani', 'mwali', 'diaspora')),
  island_label TEXT NOT NULL, -- ex: 'Grande Comore (Ngazidja)'
  city TEXT NOT NULL,         -- ex: 'Moroni', 'Mutsamudu', 'Fomboni', 'Marseille'
  slug TEXT UNIQUE NOT NULL
);

-- -----------------------------------------------------------------------------
-- 3. Table Principale : Fiches & Annonces (Listings)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,

  -- Type & Catégorisation
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pro', 'annonce', 'entraide')),
  category_id INT NOT NULL REFERENCES public.categories(id),

  -- Contenu principal
  title TEXT NOT NULL,
  description TEXT,
  price_kmf INT CHECK (price_kmf IS NULL OR price_kmf >= 0),
  price_currency TEXT NOT NULL DEFAULT 'KMF' CHECK (price_currency IN ('KMF', 'EUR')),
  price_eur NUMERIC(10, 2) CHECK (price_eur IS NULL OR price_eur >= 0),
  accepts_eur BOOLEAN NOT NULL DEFAULT false,

  -- Localisation adaptée aux Comores
  location_id INT NOT NULL REFERENCES public.locations(id),
  landmark TEXT, -- Repère visuel (ex: "En face de la mosquée de Volo-Volo")

  -- Contact (Cœur du système)
  phone_number TEXT NOT NULL, -- Format nettoyé ex: +2693312345
  has_whatsapp BOOLEAN NOT NULL DEFAULT true,
  contact_name TEXT,

  -- Médias légers (URLs Supabase Storage)
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  audio_url TEXT, -- Note vocale 30s max (WebM/MP4/MP3/OGG)

  -- Confiance, Statut & Gestion
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  edit_token TEXT NOT NULL, -- Secret : ne JAMAIS exposer côté client
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'published', 'archived', 'rejected')),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  featured_until TIMESTAMPTZ,
  is_claimed BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ, -- NULL pour fiches Pro permanentes ; +30 jours pour petites annonces

  -- Métriques simples
  views_count INT NOT NULL DEFAULT 0,
  contact_clicks_count INT NOT NULL DEFAULT 0,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger de mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_listings_updated_at ON public.listings;
CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Table des Signalements (Modération communautaire)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (
    reason IN ('faux_numero', 'arnaque', 'contenu_inapproprie', 'deja_vendu', 'autre')
  ),
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. Index de performance (priorité mobile / 3G)
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_listings_status_created
  ON public.listings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_expires_at
  ON public.listings(expires_at)
  WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_listings_featured
  ON public.listings(is_featured, featured_until)
  WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_listings_category
  ON public.listings(category_id);
CREATE INDEX IF NOT EXISTS idx_listings_location
  ON public.listings(location_id);
CREATE INDEX IF NOT EXISTS idx_listings_type
  ON public.listings(listing_type);
CREATE INDEX IF NOT EXISTS idx_listings_title_trgm
  ON public.listings USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_locations_island
  ON public.locations(island);
CREATE INDEX IF NOT EXISTS idx_reports_status
  ON public.reports(status, created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. Vue publique sûre (exclut phone_number, edit_token, user_id et fiches expirées)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS public.public_listings;
CREATE VIEW public.public_listings
WITH (security_invoker = true) AS
SELECT
  id,
  slug,
  listing_type,
  category_id,
  title,
  description,
  price_kmf,
  location_id,
  landmark,
  has_whatsapp,
  contact_name,
  image_urls,
  audio_url,
  status,
  is_verified,
  is_featured,
  featured_until,
  is_claimed,
  views_count,
  contact_clicks_count,
  expires_at,
  created_at,
  updated_at,
  price_currency,
  price_eur,
  accepts_eur
FROM public.listings
WHERE status = 'published'
  AND (expires_at IS NULL OR expires_at > NOW());

-- -----------------------------------------------------------------------------
-- 6b. Table des Bannières Publicitaires Directes (`ad_banners`)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ad_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  target_url TEXT NOT NULL,
  placement TEXT NOT NULL CHECK (placement IN ('home_top', 'category_top')),
  category_id INT REFERENCES public.categories(id) ON DELETE SET NULL,
  clicks_count INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ad_banners_active_placement
  ON public.ad_banners(placement, category_id)
  WHERE is_active = true;

DROP TRIGGER IF EXISTS trg_ad_banners_updated_at ON public.ad_banners;
CREATE TRIGGER trg_ad_banners_updated_at
  BEFORE UPDATE ON public.ad_banners
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Sécurité — Row Level Security (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_banners ENABLE ROW LEVEL SECURITY;

-- Catégories & Localités : lecture publique
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read locations" ON public.locations;
CREATE POLICY "Public read locations"
  ON public.locations FOR SELECT
  TO anon, authenticated
  USING (true);

-- Fiches : lecture publique uniquement sur status = 'published' et non expirées
DROP POLICY IF EXISTS "Public read published listings" ON public.listings;
CREATE POLICY "Public read published listings"
  ON public.listings FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    AND (expires_at IS NULL OR expires_at > NOW())
  );

-- Restriction au niveau des colonnes : empêche toute lecture de phone_number / edit_token / user_id via l'API publique
REVOKE SELECT ON public.listings FROM anon, authenticated;
GRANT SELECT (
  id, slug, listing_type, category_id, title, description, price_kmf,
  price_currency, price_eur, accepts_eur,
  location_id, landmark, has_whatsapp, contact_name,
  image_urls, audio_url, status, is_verified, is_featured, featured_until,
  is_claimed, views_count, contact_clicks_count, expires_at,
  created_at, updated_at
) ON public.listings TO anon, authenticated;

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.locations TO anon, authenticated;
GRANT SELECT ON public.public_listings TO anon, authenticated;
GRANT SELECT ON public.ad_banners TO anon, authenticated;
REVOKE INSERT ON public.reports FROM anon, authenticated;

-- Droits complets pour service_role (Server Actions serveur uniquement)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.locations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reports TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ad_banners TO service_role;
GRANT SELECT ON public.public_listings TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.categories_id_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.locations_id_seq TO service_role;

-- Droits authenticated (filtrés par les policies RLS admin ci-dessous)
GRANT INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.reports TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ad_banners TO authenticated;

-- Les mutations sur listings (INSERT/UPDATE/DELETE) passent par des Server Actions
-- utilisant SUPABASE_SERVICE_ROLE_KEY (protégées par Zod, honeypot et edit_token).
-- Les admins authentifiés (app_metadata.role = 'admin') peuvent tout gérer.
DROP POLICY IF EXISTS "Admins full access listings" ON public.listings;
CREATE POLICY "Admins full access listings"
  ON public.listings FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Signalements : création exclusivement côté serveur (Server Action rate-limitée via service_role),
-- lecture et gestion réservées aux admins authentifiés
DROP POLICY IF EXISTS "Anyone can create reports" ON public.reports;

DROP POLICY IF EXISTS "Admins manage reports" ON public.reports;
CREATE POLICY "Admins manage reports"
  ON public.reports FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Public read active ad_banners" ON public.ad_banners;
CREATE POLICY "Public read active ad_banners"
  ON public.ad_banners FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at > NOW())
  );

DROP POLICY IF EXISTS "Admins full access ad_banners" ON public.ad_banners;
CREATE POLICY "Admins full access ad_banners"
  ON public.ad_banners FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- -----------------------------------------------------------------------------
-- 7b. Fonctions RPC sécurisées (compteurs vues & clics contact)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.increment_listing_view(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.listings
  SET views_count = views_count + 1
  WHERE id = p_listing_id
    AND status = 'published'
    AND (expires_at IS NULL OR expires_at > NOW());
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_contact_click(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.listings
  SET contact_clicks_count = contact_clicks_count + 1
  WHERE id = p_listing_id
    AND status = 'published'
    AND (expires_at IS NULL OR expires_at > NOW());
END;
$$;

REVOKE ALL ON FUNCTION public.increment_listing_view(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_contact_click(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_listing_view(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.increment_contact_click(UUID) TO service_role;

CREATE OR REPLACE FUNCTION public.get_home_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'totalPros', COUNT(*) FILTER (WHERE l.listing_type = 'pro'),
    'totalAds', COUNT(*) FILTER (WHERE l.listing_type = 'annonce'),
    'totalMutualAid', COUNT(*) FILTER (WHERE l.listing_type = 'entraide'),
    'totalVerified', COUNT(*) FILTER (WHERE l.is_verified = true),
    'byIsland', jsonb_build_object(
      'ngazidja', COUNT(*) FILTER (WHERE loc.island = 'ngazidja'),
      'ndzuwani', COUNT(*) FILTER (WHERE loc.island = 'ndzuwani'),
      'mwali', COUNT(*) FILTER (WHERE loc.island = 'mwali'),
      'diaspora', COUNT(*) FILTER (WHERE loc.island = 'diaspora')
    )
  )
  FROM public.listings l
  JOIN public.locations loc ON loc.id = l.location_id
  WHERE l.status = 'published'
    AND (l.expires_at IS NULL OR l.expires_at > NOW());
$$;

GRANT EXECUTE ON FUNCTION public.get_home_stats() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.increment_banner_click(p_banner_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.ad_banners
  SET clicks_count = clicks_count + 1
  WHERE id = p_banner_id
    AND is_active = true
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at > NOW());
END;
$$;

REVOKE ALL ON FUNCTION public.increment_banner_click(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_banner_click(UUID) TO service_role;

-- -----------------------------------------------------------------------------
-- 8. Buckets Supabase Storage (Images WebP & Notes vocales)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-images',
  'listing-images',
  true,
  256000, -- 250 Ko max (cible compression client < 150 Ko WebP)
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-audio',
  'listing-audio',
  true,
  1048576, -- 1 Mo max (~30-45s audio compressé)
  ARRAY['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ad-banners',
  'ad-banners',
  true,
  256000,
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;

-- Lecture publique des fichiers médias ; écriture/suppression réservées au serveur (service_role) et aux admins
DROP POLICY IF EXISTS "Public read listing images" ON storage.objects;
CREATE POLICY "Public read listing images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('listing-images', 'listing-audio', 'ad-banners'));

DROP POLICY IF EXISTS "Admins manage listing media" ON storage.objects;
CREATE POLICY "Admins manage listing media"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id IN ('listing-images', 'listing-audio', 'ad-banners')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    bucket_id IN ('listing-images', 'listing-audio', 'ad-banners')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

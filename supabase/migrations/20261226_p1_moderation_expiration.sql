-- =============================================================================
-- PAJKOM — Migration P1 : Performance mobile, Modération manuelle, Expiration 30j
--          & Retrait hors-périmètre Mayotte
-- Date : 2026-12-26
-- À exécuter manuellement dans l'éditeur SQL du dashboard Supabase.
-- Script idempotent (peut être relancé sans effet de bord).
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Colonne d'expiration automatique (30 jours par défaut sur les annonces)
--    + statut par défaut `pending` (modération manuelle au lancement)
-- -----------------------------------------------------------------------------
ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

ALTER TABLE public.listings
  ALTER COLUMN status SET DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_listings_expires_at
  ON public.listings(expires_at)
  WHERE expires_at IS NOT NULL;

-- Appliquer 30 jours aux petites annonces déjà existantes sans date d'expiration
UPDATE public.listings
SET expires_at = created_at + INTERVAL '30 days'
WHERE listing_type = 'annonce'
  AND expires_at IS NULL;

-- -----------------------------------------------------------------------------
-- 2. Mettre à jour la vue publique `public_listings` et les droits SELECT
--    Exclut automatiquement les annonces expirées (`expires_at <= NOW()`)
--    et continue d'exclure `phone_number`, `edit_token` et `user_id`.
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
  views_count,
  contact_clicks_count,
  expires_at,
  created_at,
  updated_at
FROM public.listings
WHERE status = 'published'
  AND (expires_at IS NULL OR expires_at > NOW());

DROP POLICY IF EXISTS "Public read published listings" ON public.listings;
CREATE POLICY "Public read published listings"
  ON public.listings FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    AND (expires_at IS NULL OR expires_at > NOW())
  );

REVOKE SELECT ON public.listings FROM anon, authenticated;
GRANT SELECT (
  id, slug, listing_type, category_id, title, description, price_kmf,
  location_id, landmark, has_whatsapp, contact_name,
  image_urls, audio_url, status, is_verified, views_count,
  contact_clicks_count, expires_at, created_at, updated_at
) ON public.listings TO anon, authenticated;

GRANT SELECT ON public.public_listings TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 3. Mettre à jour les RPC compteurs pour ignorer les fiches expirées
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

-- -----------------------------------------------------------------------------
-- 4. RPC légère d'agrégation KPI pour la page d'accueil (évite de charger
--    toute la table listings côté Next.js sur réseau mobile 3G/4G)
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 5. Réduction de la limite Storage images (cible < 150 Ko WebP, plafond 250 Ko)
-- -----------------------------------------------------------------------------
UPDATE storage.buckets
SET file_size_limit = 256000
WHERE id = 'listing-images';

-- -----------------------------------------------------------------------------
-- 6. Retrait des localités Mayotte (hors périmètre V1) si non référencées
-- -----------------------------------------------------------------------------
DELETE FROM public.locations loc
WHERE loc.slug IN ('diaspora-mayotte-mamoudzou', 'diaspora-mayotte-autre')
  AND NOT EXISTS (
    SELECT 1 FROM public.listings l WHERE l.location_id = loc.id
  );

COMMIT;

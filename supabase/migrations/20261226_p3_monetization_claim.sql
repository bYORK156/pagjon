-- =============================================================================
-- PAJKOM — Migration P3 : Monétisation (Fiches Sponsorisées, Bannières Directes)
--          & Remplissage initial ("Revendiquer cette fiche")
-- Date : 2026-12-26
-- À exécuter manuellement dans l'éditeur SQL du dashboard Supabase.
-- Script idempotent (peut être relancé sans effet de bord).
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. P3.1 & P3.3 — Colonnes Sponsoring & Revendication sur `public.listings`
-- -----------------------------------------------------------------------------
ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS is_claimed BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_listings_featured
  ON public.listings(is_featured, featured_until)
  WHERE is_featured = true;

-- Mettre à jour la vue publique `public_listings` et les droits SELECT par colonne
-- (expose `is_featured`, `featured_until`, `is_claimed` ; continue d'exclure
--  `phone_number`, `edit_token`, `user_id` et les annonces expirées)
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
  updated_at
FROM public.listings
WHERE status = 'published'
  AND (expires_at IS NULL OR expires_at > NOW());

REVOKE SELECT ON public.listings FROM anon, authenticated;
GRANT SELECT (
  id, slug, listing_type, category_id, title, description, price_kmf,
  location_id, landmark, has_whatsapp, contact_name,
  image_urls, audio_url, status, is_verified, is_featured, featured_until,
  is_claimed, views_count, contact_clicks_count, expires_at,
  created_at, updated_at
) ON public.listings TO anon, authenticated;

GRANT SELECT ON public.public_listings TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. P3.2 — Table des Bannières Publicitaires Directes (`public.ad_banners`)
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

ALTER TABLE public.ad_banners ENABLE ROW LEVEL SECURITY;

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

GRANT SELECT ON public.ad_banners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ad_banners TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ad_banners TO service_role;

-- -----------------------------------------------------------------------------
-- 3. RPC sécurisée de suivi des clics bannières (`increment_banner_click`)
--    Exécutable uniquement par `service_role` via Server Action rate-limitée.
-- -----------------------------------------------------------------------------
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
-- 4. Bucket Storage optionnel `ad-banners` (images bannières <= 250 Ko)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ad-banners',
  'ad-banners',
  true,
  256000,
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;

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

COMMIT;

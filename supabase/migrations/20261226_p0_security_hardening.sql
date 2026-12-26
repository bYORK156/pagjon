-- =============================================================================
-- PAJKOM — Migration P0 : Durcissement Sécurité, RLS & Anti-Scraping
-- Date : 2026-12-26
-- À exécuter manuellement dans l'éditeur SQL du dashboard Supabase.
-- Script idempotent (peut être relancé sans effet de bord).
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Anti-scraping : retirer `phone_number` de la vue publique `public_listings`
--    et des droits SELECT accordés à `anon` / `authenticated` sur `public.listings`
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
  created_at,
  updated_at
FROM public.listings
WHERE status = 'published';

-- Restreindre strictement les colonnes lisibles par `anon` / `authenticated`
-- (exclut `phone_number`, `edit_token` et `user_id`)
REVOKE SELECT ON public.listings FROM anon, authenticated;
GRANT SELECT (
  id, slug, listing_type, category_id, title, description, price_kmf,
  location_id, landmark, has_whatsapp, contact_name,
  image_urls, audio_url, status, is_verified, views_count,
  contact_clicks_count, created_at, updated_at
) ON public.listings TO anon, authenticated;

GRANT SELECT ON public.public_listings TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. Verrouiller `public.reports` contre le spam direct via l'API PostgREST
--    Les signalements passent exclusivement par la Server Action rate-limitée
--    utilisant `service_role`.
-- -----------------------------------------------------------------------------
REVOKE INSERT ON public.reports FROM anon, authenticated;
DROP POLICY IF EXISTS "Anyone can create reports" ON public.reports;

-- S'assurer que seuls les admins authentifiés peuvent lire/gérer les signalements
DROP POLICY IF EXISTS "Admins manage reports" ON public.reports;
CREATE POLICY "Admins manage reports"
  ON public.reports FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- -----------------------------------------------------------------------------
-- 3. Fonctions RPC compteurs (vues & clics contact) sécurisées
--    Exécutables uniquement par `service_role` (via Server Actions rate-limitées).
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
    AND status = 'published';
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
    AND status = 'published';
END;
$$;

REVOKE ALL ON FUNCTION public.increment_listing_view(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_contact_click(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_listing_view(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.increment_contact_click(UUID) TO service_role;

-- -----------------------------------------------------------------------------
-- 4. Durcissement des policies Storage (`listing-images` & `listing-audio`)
--    Lecture publique uniquement ; écriture/suppression réservées à `service_role`
--    (Server Actions) ou aux admins authentifiés.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read listing images" ON storage.objects;
CREATE POLICY "Public read listing images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('listing-images', 'listing-audio'));

DROP POLICY IF EXISTS "Admins manage listing media" ON storage.objects;
CREATE POLICY "Admins manage listing media"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id IN ('listing-images', 'listing-audio')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    bucket_id IN ('listing-images', 'listing-audio')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

COMMIT;

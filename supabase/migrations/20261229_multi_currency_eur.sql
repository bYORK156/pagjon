-- =============================================================================
-- PAJKOM — Migration Multi-devises (KMF / EUR) & Paiement en Euros (Diaspora)
-- Date : 2026-12-29
-- Non destructif et idempotent.
-- =============================================================================

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS price_currency TEXT NOT NULL DEFAULT 'KMF'
    CHECK (price_currency IN ('KMF', 'EUR')),
  ADD COLUMN IF NOT EXISTS price_eur NUMERIC(10, 2)
    CHECK (price_eur IS NULL OR price_eur >= 0),
  ADD COLUMN IF NOT EXISTS accepts_eur BOOLEAN NOT NULL DEFAULT false;

CREATE OR REPLACE VIEW public.public_listings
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

GRANT SELECT (price_currency, price_eur, accepts_eur) ON public.listings TO anon, authenticated;
GRANT SELECT ON public.public_listings TO anon, authenticated, service_role;

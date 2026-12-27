-- =============================================================================
-- PAJKOM — Mise à jour des catégories
-- 1. Renomme "Santé & Pharmacies" -> "Santé & Bien-être" (slug sante-pharmacies)
-- 2. Ajoute les catégories "Mariage" et "Construction"
-- =============================================================================

UPDATE public.categories
SET name_fr = 'Santé & Bien-être'
WHERE slug = 'sante-pharmacies';

INSERT INTO public.categories (slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order)
VALUES
  ('mariage', 'Mariage', NULL, 'pro', 'Heart', '#EC4899', 13),
  ('construction', 'Construction', NULL, 'pro', 'HardHat', '#B45309', 14)
ON CONFLICT (slug) DO UPDATE
SET
  name_fr = EXCLUDED.name_fr,
  icon_name = EXCLUDED.icon_name,
  display_order = EXCLUDED.display_order;

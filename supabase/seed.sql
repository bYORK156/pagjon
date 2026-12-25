-- =============================================================================
-- PAJKOM — Données initiales (Seed MVP)
-- 12 catégories + villes clés de Grande Comore, Anjouan, Mohéli et Diaspora.
-- Script idempotent (ON CONFLICT DO NOTHING).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. 12 Catégories MVP (alignées avec docs/03_UI_UX_DESIGN_SYSTEM.md)
-- -----------------------------------------------------------------------------
INSERT INTO public.categories (slug, name_fr, name_km, listing_type, icon_name, color_hex, display_order)
VALUES
  ('artisans-batiment', 'Artisans & Bâtiment', NULL, 'pro', 'Wrench', '#D97706', 1),
  ('sante-pharmacies', 'Santé & Pharmacies', NULL, 'pro', 'Stethoscope', '#DC2626', 2),
  ('transports-taxi', 'Transports & Taxi', NULL, 'pro', 'Car', '#1D4ED8', 3),
  ('commerces-boutiques', 'Commerces & Boutiques', NULL, 'pro', 'Store', '#15803D', 4),
  ('restauration-hotels', 'Restauration & Hôtels', NULL, 'pro', 'Utensils', '#EA580C', 5),
  ('services-administratif', 'Services & Administratif', NULL, 'pro', 'Briefcase', '#334155', 6),
  ('education-cours', 'Éducation & Cours', NULL, 'pro', 'GraduationCap', '#7C3AED', 7),
  ('immobilier', 'Immobilier', NULL, 'annonce', 'Home', '#0F766E', 8),
  ('vehicules', 'Véhicules', NULL, 'annonce', 'Bike', '#2563EB', 9),
  ('a-vendre', 'À vendre (Occasion/Neuf)', NULL, 'annonce', 'Tag', '#CA8A04', 10),
  ('emploi', 'Emploi', NULL, 'annonce', 'Users', '#0369A1', 11),
  ('entraide-coups-de-main', 'Entraide & Coups de main', NULL, 'entraide', 'HeartHandshake', '#16A34A', 12)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Localités clés : Grande Comore (Ngazidja)
-- -----------------------------------------------------------------------------
INSERT INTO public.locations (island, island_label, city, slug)
VALUES
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Moroni', 'ngazidja-moroni'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Mitsamiouli', 'ngazidja-mitsamiouli'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Foumbouni', 'ngazidja-foumbouni'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Iconi', 'ngazidja-iconi'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Mbeni', 'ngazidja-mbeni'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Chindini', 'ngazidja-chindini'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Mitsoudjé', 'ngazidja-mitsoudje'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Dembeni', 'ngazidja-dembeni'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Hahaya (Aéroport)', 'ngazidja-hahaya'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Koimbani', 'ngazidja-koimbani'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Oichili', 'ngazidja-oichili'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Bangoi-Kouni', 'ngazidja-bangoi-kouni'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Itsandra', 'ngazidja-itsandra'),
  ('ngazidja', 'Grande Comore (Ngazidja)', 'Autre (Grande Comore)', 'ngazidja-autre')
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 3. Localités clés : Anjouan (Ndzuwani)
-- -----------------------------------------------------------------------------
INSERT INTO public.locations (island, island_label, city, slug)
VALUES
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Mutsamudu', 'ndzuwani-mutsamudu'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Domoni', 'ndzuwani-domoni'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Ouani', 'ndzuwani-ouani'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Sima', 'ndzuwani-sima'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Pomoni', 'ndzuwani-pomoni'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Mirontsy', 'ndzuwani-mirontsy'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Koni-Djodjo', 'ndzuwani-koni-djodjo'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Bambao Mtsanga', 'ndzuwani-bambao-mtsanga'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Mrémani', 'ndzuwani-mremani'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Adda-Douéni', 'ndzuwani-adda-doueni'),
  ('ndzuwani', 'Anjouan (Ndzuwani)', 'Autre (Anjouan)', 'ndzuwani-autre')
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 4. Localités clés : Mohéli (Mwali)
-- -----------------------------------------------------------------------------
INSERT INTO public.locations (island, island_label, city, slug)
VALUES
  ('mwali', 'Mohéli (Mwali)', 'Fomboni', 'mwali-fomboni'),
  ('mwali', 'Mohéli (Mwali)', 'Nioumachoi', 'mwali-nioumachoi'),
  ('mwali', 'Mohéli (Mwali)', 'Hoani', 'mwali-hoani'),
  ('mwali', 'Mohéli (Mwali)', 'Wanani', 'mwali-wanani'),
  ('mwali', 'Mohéli (Mwali)', 'Djoiezi', 'mwali-djoiezi'),
  ('mwali', 'Mohéli (Mwali)', 'Miringoni', 'mwali-miringoni'),
  ('mwali', 'Mohéli (Mwali)', 'Itsamia', 'mwali-itsamia'),
  ('mwali', 'Mohéli (Mwali)', 'Autre (Mohéli)', 'mwali-autre')
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 5. Localités clés : Diaspora (France, Mayotte, La Réunion, Autre)
-- -----------------------------------------------------------------------------
INSERT INTO public.locations (island, island_label, city, slug)
VALUES
  ('diaspora', 'Diaspora', 'Marseille (France)', 'diaspora-marseille'),
  ('diaspora', 'Diaspora', 'Paris / Île-de-France', 'diaspora-paris'),
  ('diaspora', 'Diaspora', 'Lyon (France)', 'diaspora-lyon'),
  ('diaspora', 'Diaspora', 'Toulouse (France)', 'diaspora-toulouse'),
  ('diaspora', 'Diaspora', 'Mamoudzou (Mayotte)', 'diaspora-mayotte-mamoudzou'),
  ('diaspora', 'Diaspora', 'Autre (Mayotte)', 'diaspora-mayotte-autre'),
  ('diaspora', 'Diaspora', 'Saint-Denis (La Réunion)', 'diaspora-reunion-saint-denis'),
  ('diaspora', 'Diaspora', 'Saint-Pierre (La Réunion)', 'diaspora-reunion-saint-pierre'),
  ('diaspora', 'Diaspora', 'Autre (France)', 'diaspora-france-autre'),
  ('diaspora', 'Diaspora', 'Autre pays (Diaspora)', 'diaspora-autre')
ON CONFLICT (slug) DO NOTHING;

-- =============================================================================
-- PAJKOM — Migration Admin Office V2 :
-- 1. Formats Word, Markdown, PowerPoint + logo d'en-tête sur admin_documents
-- 2. Galerie Admin (table admin_assets + bucket storage admin-assets)
-- 3. Constructeur Annuaire Papier Pages Jaunes (table print_directory_entries)
-- =============================================================================

BEGIN;

-- 1. Étendre admin_documents pour Word, Markdown, PowerPoint et logo d'en-tête
ALTER TABLE public.admin_documents
  DROP CONSTRAINT IF EXISTS admin_documents_doc_type_check;

ALTER TABLE public.admin_documents
  ADD CONSTRAINT admin_documents_doc_type_check
  CHECK (doc_type IN ('document', 'word', 'markdown', 'presentation', 'spreadsheet', 'contract', 'report'));

ALTER TABLE public.admin_documents
  ADD COLUMN IF NOT EXISTS header_logo_url TEXT;

-- 2. Table Galerie Admin (logos, photos, templates/brouillons)
CREATE TABLE IF NOT EXISTS public.admin_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  asset_kind TEXT NOT NULL DEFAULT 'photo'
    CHECK (asset_kind IN ('logo', 'photo', 'template', 'other')),
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  file_size_bytes INTEGER NOT NULL DEFAULT 0 CHECK (file_size_bytes >= 0),
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  description TEXT,
  tags TEXT,
  uploaded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_assets_kind_created
  ON public.admin_assets (asset_kind, created_at DESC);

ALTER TABLE public.admin_assets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_assets FROM anon, authenticated;
GRANT ALL ON public.admin_assets TO authenticated, service_role;

DROP POLICY IF EXISTS "Admins full access admin_assets" ON public.admin_assets;
CREATE POLICY "Admins full access admin_assets"
  ON public.admin_assets FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Bucket Storage dédié pour la galerie admin (10 Mo max)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('admin-assets', 'admin-assets', true, 10485760)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read admin assets" ON storage.objects;
CREATE POLICY "Public read admin assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'admin-assets');

DROP POLICY IF EXISTS "Admins manage admin assets" ON storage.objects;
CREATE POLICY "Admins manage admin assets"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'admin-assets'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    bucket_id = 'admin-assets'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 3. Table Constructeur Annuaire Papier Pages Jaunes
CREATE TABLE IF NOT EXISTS public.print_directory_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  edition_year INTEGER NOT NULL DEFAULT 2027,
  company_name TEXT NOT NULL,
  contact_person TEXT,
  category_name TEXT NOT NULL,
  specialty TEXT,
  island TEXT NOT NULL DEFAULT 'ngazidja'
    CHECK (island IN ('ngazidja', 'ndzuwani', 'mwali', 'maore', 'diaspora')),
  city TEXT NOT NULL,
  neighborhood TEXT,
  address_landmark TEXT,
  po_box TEXT,
  phone_primary TEXT NOT NULL,
  phone_secondary TEXT,
  whatsapp_number TEXT,
  email TEXT,
  website TEXT,
  social_handle TEXT,
  opening_hours TEXT,
  short_description TEXT,
  services_tags TEXT,
  format_tier TEXT NOT NULL DEFAULT 'standard'
    CHECK (format_tier IN ('standard', 'encadre', 'quart_page', 'demi_page', 'pleine_page')),
  print_status TEXT NOT NULL DEFAULT 'a_verifier'
    CHECK (print_status IN ('a_verifier', 'pret_impression', 'bon_a_tirer', 'exclu')),
  payment_status TEXT NOT NULL DEFAULT 'gratuit'
    CHECK (payment_status IN ('gratuit', 'devis', 'paye')),
  amount_kmf INTEGER CHECK (amount_kmf IS NULL OR amount_kmf >= 0),
  logo_url TEXT,
  internal_notes TEXT,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_print_directory_island_cat_name
  ON public.print_directory_entries (edition_year, island, category_name, company_name);

CREATE INDEX IF NOT EXISTS idx_print_directory_status
  ON public.print_directory_entries (print_status, payment_status);

ALTER TABLE public.print_directory_entries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.print_directory_entries FROM anon, authenticated;
GRANT ALL ON public.print_directory_entries TO authenticated, service_role;

DROP POLICY IF EXISTS "Admins full access print_directory_entries" ON public.print_directory_entries;
CREATE POLICY "Admins full access print_directory_entries"
  ON public.print_directory_entries FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

COMMIT;

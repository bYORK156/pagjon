-- =============================================================================
-- PAJKOM — Migration Admin Office Suite (Documents, Signatures, Tableurs, Notes)
-- Date : 2026-12-29
-- Accès strictement réservé aux administrateurs (`app_metadata.role = 'admin'`).
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.admin_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'document'
    CHECK (doc_type IN ('document', 'spreadsheet', 'contract', 'report')),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'review', 'signed', 'archived')),
  content TEXT NOT NULL DEFAULT '',
  sheet_data JSONB,
  amount_kmf INTEGER CHECK (amount_kmf IS NULL OR amount_kmf >= 0),
  currency TEXT NOT NULL DEFAULT 'KMF' CHECK (currency IN ('KMF', 'EUR')),
  signature_data_url TEXT,
  signed_by TEXT,
  signed_at TIMESTAMPTZ,
  shared_with TEXT,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES public.admin_documents(id) ON DELETE CASCADE,
  author_email TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'note'
    CHECK (category IN ('decision', 'task', 'note', 'alert')),
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('high', 'normal', 'low')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'done')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_documents_status_updated
  ON public.admin_documents (status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_documents_type
  ON public.admin_documents (doc_type, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_notes_created
  ON public.admin_notes (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_notes_document
  ON public.admin_notes (document_id)
  WHERE document_id IS NOT NULL;

ALTER TABLE public.admin_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_documents FROM anon, authenticated;
REVOKE ALL ON public.admin_notes FROM anon, authenticated;
GRANT ALL ON public.admin_documents TO authenticated, service_role;
GRANT ALL ON public.admin_notes TO authenticated, service_role;

DROP POLICY IF EXISTS "Admins full access admin_documents" ON public.admin_documents;
CREATE POLICY "Admins full access admin_documents"
  ON public.admin_documents FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access admin_notes" ON public.admin_notes;
CREATE POLICY "Admins full access admin_notes"
  ON public.admin_notes FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

COMMIT;

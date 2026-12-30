"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deleteAdminDocumentAction,
  saveAdminDocumentAction,
  signAdminDocumentAction,
  updateAdminDocumentStatusAction,
} from "@/lib/actions/admin-office";
import {
  exportDocxFile,
  exportMarkdownFile,
  slugifyFilename,
} from "@/lib/office-export";
import { cn } from "@/lib/utils";
import type {
  AdminAssetRow,
  AdminDocStatus,
  AdminDocType,
  AdminDocumentRow,
} from "@/types/database";

interface AdminDocumentsOfficeProps {
  documents: AdminDocumentRow[];
  assets: AdminAssetRow[];
  adminEmail: string;
  pendingLogoUrl?: string | null;
  onConsumePendingLogo?: () => void;
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const DOC_TEMPLATES: ReadonlyArray<{
  label: string;
  doc_type: AdminDocType;
  title: string;
  amount_kmf: number | null;
  content: string;
}> = [
  {
    label: "Word / Lettre vierge",
    doc_type: "word",
    title: "Nouvelle lettre Word — Pajkom",
    amount_kmf: null,
    content: "",
  },
  {
    label: "Markdown (.md) vierge",
    doc_type: "markdown",
    title: "Nouveau document Markdown",
    amount_kmf: null,
    content: `# Titre du document

Écrivez ici en **Markdown** avec aperçu en direct.

## Points clés
- Point 1
- Point 2

> Citation ou note importante.`,
  },
  {
    label: "Lettre de démarchage Pro",
    doc_type: "word",
    title: "Lettre de démarchage — Annuaire Pajkom Comores",
    amount_kmf: 15000,
    content: `Moroni, le ${new Date().toLocaleDateString("fr-FR")}

À l'attention de : [Nom du Dirigeant / Entreprise]
[Quartier, Ville — Île]

Objet : Référencement de votre entreprise dans les Pages Jaunes des Comores (Pajkom)

Madame, Monsieur,

Nous avons le plaisir de vous présenter Pajkom (pajkom.com), l'annuaire officiel des professionnels, artisans et entreprises des Comores, prochainement accompagné de son édition papier distribuée en librairies et à la Poste.

Votre présence sur Pajkom vous permet de :
- Être trouvé immédiatement par téléphone et WhatsApp par les clients locaux et la diaspora ;
- Valoriser votre savoir-faire avec le badge « Pro Vérifié » ;
- Réserver un encart mis en avant dans notre prochaine édition imprimée.

Nous restons à votre disposition au +269 773 00 00 ou par e-mail à bonjour@pajkom.com pour finaliser votre fiche ensemble.

Bien cordialement,

L'équipe Pajkom — Pages Jaunes des Comores`,
  },
  {
    label: "Contrat Sponsoring Pro",
    doc_type: "contract",
    title: "Contrat de Sponsoring Fiche Pro — Pajkom",
    amount_kmf: 15000,
    content: `CONTRAT DE MISE EN AVANT SPONSORISÉE — PAJKOM COMORES

Entre :
- Pajkom — Pages Jaunes des Comores (bonjour@pajkom.com)
- Et l'Annonceur : [Nom de l'entreprise / Artisan], [Ville / Île], Tél : [+269 ...]

OBJET :
Mise en avant sponsorisée de la fiche professionnelle en tête des résultats sur pajkom.com.

DURÉE & TARIF :
- Durée : 30 jours (ou 90 jours) à compter de l'activation
- Montant convenu : 15 000 KMF (≈ 30,50 €)
- Mode de règlement : Mobile Money / Espèces / Virement EUR

Fait à Moroni, le ${new Date().toLocaleDateString("fr-FR")}`,
  },
  {
    label: "Facture / Devis KMF & €",
    doc_type: "document",
    title: "Facture N° PAJ-2026-001",
    amount_kmf: 25000,
    content: `FACTURE / DEVIS — PAJKOM COMORES
Référence : PAJ-2026-001
Date : ${new Date().toLocaleDateString("fr-FR")}

Client : [Nom / Société]
Adresse : [Quartier, Ville, Île]

DÉSIGNATION :
1. Pack Visibilité Pro + Vérification officielle ........ 15 000 KMF
2. Encart Annuaire Papier Édition 2027 .................. 10 000 KMF

TOTAL NET À PAYER : 25 000 KMF (soit ≈ 50,80 €)`,
  },
];

const STATUS_BADGES: Record<
  AdminDocStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Brouillon",
    className: "bg-surface-canvas text-surface-variant-text",
  },
  review: {
    label: "En révision",
    className: "bg-sun-gold-soft text-charcoal-deep",
  },
  signed: {
    label: "Signé",
    className: "bg-comoros-green text-white",
  },
  archived: {
    label: "Archivé",
    className: "bg-deep-charcoal/15 text-[#111111]",
  },
};

const TYPE_LABELS: Record<AdminDocType, string> = {
  word: "Word / Lettre",
  markdown: "Markdown",
  document: "Document",
  contract: "Contrat",
  report: "Rapport",
  spreadsheet: "Excel",
  presentation: "PowerPoint",
};

function renderMarkdownPreview(md: string): string {
  const esc = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = esc.split(/\r?\n/);
  const htmlLines = lines.map((line) => {
    if (line.startsWith("### "))
      return `<h3 class="mt-3 text-base font-bold text-[#111111]">${line.slice(4)}</h3>`;
    if (line.startsWith("## "))
      return `<h2 class="mt-4 text-lg font-bold text-comoros-green">${line.slice(3)}</h2>`;
    if (line.startsWith("# "))
      return `<h1 class="mt-2 text-xl font-bold text-[#111111]">${line.slice(2)}</h1>`;
    if (line.startsWith("&gt; "))
      return `<blockquote class="my-2 border-l-4 border-sun-gold bg-surface-canvas px-3 py-2 italic text-surface-variant-text">${line.slice(5)}</blockquote>`;
    if (line.startsWith("- ") || line.startsWith("* "))
      return `<li class="ml-5 list-disc">${line.slice(2)}</li>`;
    if (line.trim() === "") return `<div class="h-2"></div>`;
    return `<p class="leading-relaxed">${line}</p>`;
  });

  return htmlLines
    .join("\n")
    .replace(
      /!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g,
      '<img src="$2" alt="$1" class="my-2 max-h-40 rounded-xl border border-outline-variant object-contain" />',
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-surface-canvas px-1.5 py-0.5 font-mono text-xs">$1</code>',
    );
}

export function AdminDocumentsOffice({
  documents,
  assets,
  adminEmail,
  pendingLogoUrl,
  onConsumePendingLogo,
  onRefresh,
  onNotify,
}: AdminDocumentsOfficeProps) {
  const editorDocs = documents.filter(
    (d) => d.doc_type !== "spreadsheet" && d.doc_type !== "presentation",
  );
  const imageAssets = assets.filter((a) => a.mime_type.startsWith("image/"));

  const [statusFilter, setStatusFilter] = useState<AdminDocStatus | "all">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    editorDocs[0]?.id ?? null,
  );

  // Editor fields
  const [docId, setDocId] = useState<string | undefined>(editorDocs[0]?.id);
  const [title, setTitle] = useState(
    editorDocs[0]?.title ?? "Nouvelle lettre Word — Pajkom",
  );
  const [docType, setDocType] = useState<AdminDocType>(
    editorDocs[0]?.doc_type ?? "word",
  );
  const [status, setStatus] = useState<AdminDocStatus>(
    editorDocs[0]?.status ?? "draft",
  );
  const [content, setContent] = useState(editorDocs[0]?.content ?? "");
  const [amountKmf, setAmountKmf] = useState(
    editorDocs[0]?.amount_kmf ? String(editorDocs[0].amount_kmf) : "",
  );
  const [headerLogoUrl, setHeaderLogoUrl] = useState<string>(
    pendingLogoUrl || editorDocs[0]?.header_logo_url || "",
  );
  const [sharedWith, setSharedWith] = useState(
    editorDocs[0]?.shared_with ?? "",
  );
  const [signatureUrl, setSignatureUrl] = useState<string | null>(
    editorDocs[0]?.signature_data_url ?? null,
  );
  const [signedBy, setSignedBy] = useState<string | null>(
    editorDocs[0]?.signed_by ?? null,
  );
  const [signedAt, setSignedAt] = useState<string | null>(
    editorDocs[0]?.signed_at ?? null,
  );
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);

  // Signature pad modal
  const [showSignModal, setShowSignModal] = useState(false);
  const [signerName, setSignerName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (pendingLogoUrl) {
      onConsumePendingLogo?.();
    }
  }, [pendingLogoUrl, onConsumePendingLogo]);

  const filteredDocs = editorDocs.filter((doc) => {
    if (statusFilter !== "all" && doc.status !== statusFilter) return false;
    if (
      searchQuery.trim() &&
      !`${doc.title} ${doc.content}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  function loadDocument(doc: AdminDocumentRow) {
    setSelectedId(doc.id);
    setDocId(doc.id);
    setTitle(doc.title);
    setDocType(doc.doc_type);
    setStatus(doc.status);
    setContent(doc.content);
    setAmountKmf(doc.amount_kmf !== null ? String(doc.amount_kmf) : "");
    setHeaderLogoUrl(doc.header_logo_url ?? "");
    setSharedWith(doc.shared_with ?? "");
    setSignatureUrl(doc.signature_data_url);
    setSignedBy(doc.signed_by);
    setSignedAt(doc.signed_at);
  }

  function startNewFromTemplate(tpl?: (typeof DOC_TEMPLATES)[number]) {
    setSelectedId(null);
    setDocId(undefined);
    setTitle(tpl?.title ?? "Nouvelle lettre Word — Pajkom");
    setDocType(tpl?.doc_type ?? "word");
    setStatus("draft");
    setContent(tpl?.content ?? "");
    setAmountKmf(tpl?.amount_kmf ? String(tpl.amount_kmf) : "");
    setSharedWith("");
    setSignatureUrl(null);
    setSignedBy(null);
    setSignedAt(null);
  }

  function insertMarkdownSnippet(snippet: string) {
    setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  }

  function handleSave() {
    startTransition(async () => {
      const parsedAmount = amountKmf.trim()
        ? Math.max(0, Math.round(Number(amountKmf)))
        : null;
      const res = await saveAdminDocumentAction({
        id: docId,
        title,
        doc_type: docType,
        status,
        content,
        amount_kmf: Number.isFinite(parsedAmount) ? parsedAmount : null,
        currency: "KMF",
        header_logo_url: headerLogoUrl.trim() || null,
        shared_with: sharedWith.trim() || null,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success && res.data) {
        loadDocument(res.data);
        onRefresh();
      }
    });
  }

  // Signature canvas pointer handlers
  useEffect(() => {
    if (!showSignModal || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setHasStroke(false);
  }, [showSignModal]);

  function getCanvasCoords(
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
  ) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasCoords(e, canvas);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e, canvasRef.current);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  }

  function handlePointerUp() {
    drawingRef.current = false;
  }

  function clearSignatureCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }

  function handleApplySignature() {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    const dataUrl = canvas.toDataURL("image/png");

    startTransition(async () => {
      let targetId = docId;
      if (!targetId) {
        const saved = await saveAdminDocumentAction({
          title,
          doc_type: docType,
          status: "review",
          content,
          amount_kmf: amountKmf.trim() ? Number(amountKmf) : null,
          header_logo_url: headerLogoUrl.trim() || null,
          shared_with: sharedWith.trim() || null,
        });
        if (!saved.success || !saved.data) {
          onNotify("error", saved.message);
          return;
        }
        targetId = saved.data.id;
      }

      const res = await signAdminDocumentAction({
        id: targetId,
        signature_data_url: dataUrl,
        signer_name: signerName.trim() || undefined,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success && res.data) {
        loadDocument(res.data);
        setShowSignModal(false);
        onRefresh();
      }
    });
  }

  function handleExportDocx() {
    exportDocxFile(slugifyFilename(title, "pajkom-document"), {
      title,
      subtitle: `${TYPE_LABELS[docType]} · ${STATUS_BADGES[status].label}${amountKmf ? ` · ${Number(amountKmf).toLocaleString("fr-FR")} KMF` : ""}`,
      body: content,
      footer: signedBy
        ? `Signé électroniquement par ${signedBy}${signedAt ? ` le ${new Date(signedAt).toLocaleString("fr-FR")}` : ""}`
        : "Document officiel généré depuis Pajkom Office (pajkom.com)",
    });
    onNotify("success", "Fichier Word (.docx) téléchargé !");
  }

  function handleExportMd() {
    const headerBlock = headerLogoUrl ? `![Logo](${headerLogoUrl})\n\n` : "";
    const md = `${headerBlock}# ${title}\n\n${content}`;
    exportMarkdownFile(slugifyFilename(title, "pajkom-document"), md);
    onNotify("success", "Fichier Markdown (.md) téléchargé !");
  }

  function handlePrintPdf() {
    const printWin = window.open("", "_blank", "width=840,height=900");
    if (!printWin) return;
    const escapedTitle = title
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const renderedBody =
      docType === "markdown"
        ? `<div class="md">${renderMarkdownPreview(content)}</div>`
        : `<pre>${content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>`;

    printWin.document.write(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>${escapedTitle} — Pajkom</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111; padding: 40px; max-width: 780px; margin: auto; }
  header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 14px; margin-bottom: 24px; gap: 16px; }
  .logo { max-height: 64px; max-width: 220px; object-fit: contain; }
  .brand { font-size: 20px; font-weight: 800; }
  .badge { background: #ffd100; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  h1 { font-size: 22px; margin: 0 0 16px; }
  pre { white-space: pre-wrap; font-family: inherit; line-height: 1.65; font-size: 14px; }
  .md { line-height: 1.65; font-size: 14px; }
  .sig { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 16px; }
  .sig img { max-height: 90px; border: 1px solid #ddd; border-radius: 8px; padding: 6px; }
</style>
</head>
<body>
  <header>
    <div>
      ${headerLogoUrl ? `<img src="${headerLogoUrl}" alt="Logo" class="logo" />` : `<div class="brand">PAJKOM · Pages Jaunes des Comores</div>`}
    </div>
    <div class="badge">${STATUS_BADGES[status].label}</div>
  </header>
  <h1>${escapedTitle}</h1>
  ${amountKmf ? `<p><strong>Montant :</strong> ${Number(amountKmf).toLocaleString("fr-FR")} KMF</p>` : ""}
  ${renderedBody}
  ${
    signatureUrl
      ? `<div class="sig">
          <p><strong>Signé électroniquement par :</strong> ${signedBy ?? adminEmail}</p>
          <p><small>Horodatage : ${signedAt ? new Date(signedAt).toLocaleString("fr-FR") : ""}</small></p>
          <img src="${signatureUrl}" alt="Signature" />
        </div>`
      : ""
  }
</body>
</html>`);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  }

  function handleShareWhatsApp() {
    const summary = `*${title}* (Pajkom)\n\n${content.slice(0, 700)}${content.length > 700 ? "..." : ""}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(summary)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Word, Lettres, Contrats &amp; Markdown
          </h1>
          <p className="text-sm text-surface-variant-text">
            Rédigez vos lettres (avec logos depuis votre Galerie), éditez en
            Markdown avec aperçu live, signez et exportez en `.docx`, `.md` ou PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => startNewFromTemplate(DOC_TEMPLATES[0])}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon name="note_add" className="text-[17px]" />
            <span>Nouveau Word / Lettre</span>
          </button>
          <button
            type="button"
            onClick={() => startNewFromTemplate(DOC_TEMPLATES[1])}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
          >
            <MaterialIcon name="markdown" className="text-[17px]" />
            <span>Nouveau Markdown (.md)</span>
          </button>
        </div>
      </div>

      {/* Quick Templates */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-surface-variant-text">
          Modèles prêts à l&apos;emploi :
        </span>
        {DOC_TEMPLATES.slice(2).map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => startNewFromTemplate(tpl)}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
          >
            <MaterialIcon name="description" className="text-[15px]" />
            <span>{tpl.label}</span>
          </button>
        ))}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Saved Documents */}
        <aside className="flex flex-col gap-3 rounded-[24px] border border-outline-variant bg-white p-4 lg:col-span-4">
          <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-canvas px-3.5">
            <MaterialIcon
              name="search"
              className="text-[18px] text-surface-variant-text"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un document..."
              className="min-h-10 w-full border-0 bg-transparent text-xs text-[#111111] placeholder:text-muted-gray focus:ring-0"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {(
              [
                { key: "all", label: "Tous" },
                { key: "draft", label: "Brouillons" },
                { key: "signed", label: "Signés" },
                { key: "archived", label: "Archives" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold",
                  statusFilter === f.key
                    ? "bg-deep-charcoal text-sun-gold"
                    : "bg-surface-canvas text-surface-variant-text hover:bg-sun-gold-soft",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex max-h-[540px] flex-col gap-2 overflow-y-auto pr-1">
            {filteredDocs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-outline-variant p-6 text-center text-xs text-muted-gray">
                Aucun document. Cliquez sur « Nouveau Word / Lettre » ou «
                Nouveau Markdown » pour commencer.
              </p>
            ) : (
              filteredDocs.map((doc) => {
                const badge = STATUS_BADGES[doc.status];
                const isSelected = doc.id === selectedId;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => loadDocument(doc)}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-2xl border p-3 text-left transition-colors",
                      isSelected
                        ? "border-2 border-[#111111] bg-sun-gold-soft/70"
                        : "border-outline-variant bg-surface-canvas/40 hover:bg-surface-canvas",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-xs font-semibold text-[#111111]">
                        {doc.title}
                      </p>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          badge.className,
                        )}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-surface-variant-text">
                      <span className="rounded bg-white px-1.5 py-0.5">
                        {TYPE_LABELS[doc.doc_type]}
                      </span>
                      <span>
                        {new Date(doc.updated_at).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Editor + Gallery Logo + Live Markdown Preview */}
        <section className="flex flex-col gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 lg:col-span-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <label className="flex flex-col gap-1 sm:col-span-6">
              <span className="text-xs font-semibold text-[#111111]">
                Titre du document
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-sm font-semibold text-[#111111]"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#111111]">
                Format
              </span>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as AdminDocType)}
                className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm font-medium"
              >
                <option value="word">Word / Lettre</option>
                <option value="markdown">Markdown (.md)</option>
                <option value="contract">Contrat</option>
                <option value="document">Facture / Document</option>
                <option value="report">Rapport / CR</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#111111]">
                Montant (KMF)
              </span>
              <input
                type="number"
                value={amountKmf}
                onChange={(e) => setAmountKmf(e.target.value)}
                placeholder="Optionnel"
                className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm tabular-nums"
              />
            </label>
          </div>

          {/* Header Logo Picker from Gallery */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-canvas/60 px-4 py-2.5">
            <div className="flex items-center gap-3">
              {headerLogoUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={headerLogoUrl}
                    alt="Logo d'en-tête"
                    className="h-10 max-w-[140px] rounded-lg border border-outline-variant bg-white p-1 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setHeaderLogoUrl("")}
                    className="text-xs font-semibold text-flag-red hover:underline"
                  >
                    Retirer le logo
                  </button>
                </>
              ) : (
                <span className="text-xs font-medium text-surface-variant-text">
                  En-tête lettre : logo Pajkom par défaut (ou choisissez un logo
                  de votre Galerie)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHeaderLogoUrl("/logo-pajkom.svg")}
                className="rounded-full border border-outline-variant bg-white px-3 py-1 text-[11px] font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                Logo Pajkom
              </button>
              <button
                type="button"
                onClick={() => setShowGalleryPicker((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-deep-charcoal px-3 py-1 text-[11px] font-semibold text-sun-gold"
              >
                <MaterialIcon name="photo_library" className="text-[14px]" />
                <span>Choisir depuis ma Galerie ({imageAssets.length})</span>
              </button>
            </div>
          </div>

          {showGalleryPicker ? (
            <div className="rounded-2xl border border-[#111111]/25 bg-white p-3">
              <p className="mb-2 text-xs font-semibold text-[#111111]">
                Cliquez sur un logo ou une photo pour l&apos;insérer :
              </p>
              {imageAssets.length === 0 ? (
                <p className="text-xs text-muted-gray">
                  Aucune image chargée dans la Galerie pour l&apos;instant.
                  Allez dans l&apos;onglet « Galerie &amp; Logos » pour en
                  téléverser.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {imageAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-canvas/50 p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.public_url}
                        alt={asset.name}
                        className="h-14 w-full rounded-lg bg-white object-contain p-1"
                      />
                      <p className="truncate text-[11px] font-semibold text-[#111111]">
                        {asset.name}
                      </p>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setHeaderLogoUrl(asset.public_url);
                            setShowGalleryPicker(false);
                            onNotify(
                              "success",
                              `Logo « ${asset.name} » ajouté en en-tête.`,
                            );
                          }}
                          className="flex-1 rounded-lg bg-sun-gold py-1 text-[10px] font-bold text-charcoal-deep"
                        >
                          En-tête
                        </button>
                        {docType === "markdown" ? (
                          <button
                            type="button"
                            onClick={() => {
                              insertMarkdownSnippet(
                                `![${asset.name}](${asset.public_url})`,
                              );
                              setShowGalleryPicker(false);
                            }}
                            className="flex-1 rounded-lg bg-deep-charcoal py-1 text-[10px] font-bold text-white"
                          >
                            Dans MD
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* Markdown formatting toolbar when in Markdown mode */}
          {docType === "markdown" ? (
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-surface-canvas px-3 py-1.5 text-xs">
              <span className="font-semibold text-surface-variant-text">
                Markdown :
              </span>
              {[
                { label: "H1", snippet: "# Titre" },
                { label: "H2", snippet: "## Sous-titre" },
                { label: "Gras", snippet: "**texte en gras**" },
                { label: "Liste", snippet: "- Élément" },
                { label: "Citation", snippet: "> Note importante" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => insertMarkdownSnippet(btn.snippet)}
                  className="rounded-lg border border-outline-variant bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111111] hover:bg-sun-gold-soft"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          ) : null}

          {/* Editor Area (Split screen for Markdown, full width for Word/Letters) */}
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              docType === "markdown" && "xl:grid-cols-2",
            )}
          >
            <textarea
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                docType === "markdown"
                  ? "# Titre\n\nÉcrivez votre document Markdown ici..."
                  : "Rédigez votre lettre de démarchage, courrier officiel, contrat ou facture ici..."
              }
              className="w-full rounded-2xl border border-outline-variant bg-surface-canvas/60 p-4 font-sans text-sm leading-relaxed text-[#111111] focus:border-deep-charcoal focus:bg-white"
            />

            {docType === "markdown" ? (
              <div className="max-h-[380px] overflow-y-auto rounded-2xl border border-outline-variant bg-white p-4 text-sm text-[#111111]">
                <p className="mb-2 border-b border-outline-variant pb-1.5 text-[11px] font-bold uppercase text-muted-gray">
                  Aperçu Markdown en direct
                </p>
                <div
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdownPreview(content),
                  }}
                />
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Statut du workflow
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AdminDocStatus)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
              >
                <option value="draft">Brouillon</option>
                <option value="review">En révision / Validation</option>
                <option value="signed">Signé</option>
                <option value="archived">Archivé</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Partagé avec (collaborateurs / client)
              </span>
              <input
                type="text"
                value={sharedWith}
                onChange={(e) => setSharedWith(e.target.value)}
                placeholder="Ex : imprimeur@exemple.km, équipe Moroni..."
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs"
              />
            </label>
          </div>

          {/* Signature Preview */}
          {signatureUrl ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-comoros-green/40 bg-surface-canvas p-3.5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={signatureUrl}
                  alt="Signature électronique apposée"
                  className="h-14 rounded-xl border border-outline-variant bg-white px-2 py-1"
                />
                <div className="text-xs">
                  <p className="font-semibold text-comoros-green">
                    Document signé électroniquement
                  </p>
                  <p className="text-[#111111]">Par : {signedBy}</p>
                  {signedAt ? (
                    <p className="text-[11px] text-muted-gray tabular-nums">
                      Le {new Date(signedAt).toLocaleString("fr-FR")}
                    </p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSignModal(true)}
                className="rounded-full border border-outline-variant bg-white px-3 py-1.5 text-xs font-semibold text-[#111111]"
              >
                Re-signer
              </button>
            </div>
          ) : null}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={isPending}
                onClick={handleSave}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
              >
                <MaterialIcon name="save" className="text-[17px]" />
                <span>Enregistrer</span>
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowSignModal(true)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
              >
                <MaterialIcon name="draw" className="text-[17px]" />
                <span>Signer</span>
              </button>

              <button
                type="button"
                onClick={handleExportDocx}
                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-flag-blue px-3.5 text-xs font-semibold text-flag-blue-ink"
              >
                <MaterialIcon name="download" className="text-[16px]" />
                <span>Word (.docx)</span>
              </button>

              <button
                type="button"
                onClick={handleExportMd}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                <span>.MD</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                <MaterialIcon name="print" className="text-[16px]" />
                <span>PDF</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-whatsapp px-3 text-xs font-semibold text-white"
              >
                <MaterialIcon name="share" className="text-[15px]" />
                <span>WhatsApp</span>
              </button>

              {docId ? (
                <>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const nextStatus: AdminDocStatus =
                          status === "archived" ? "draft" : "archived";
                        const res = await updateAdminDocumentStatusAction(
                          docId,
                          nextStatus,
                        );
                        onNotify(
                          res.success ? "success" : "error",
                          res.message,
                        );
                        if (res.success) {
                          setStatus(nextStatus);
                          onRefresh();
                        }
                      })
                    }
                    className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
                  >
                    <MaterialIcon name="archive" className="text-[16px]" />
                    <span>
                      {status === "archived" ? "Restaurer" : "Archiver"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    aria-label="Supprimer le document"
                    onClick={() =>
                      startTransition(async () => {
                        const res = await deleteAdminDocumentAction(docId);
                        onNotify(
                          res.success ? "success" : "error",
                          res.message,
                        );
                        if (res.success) {
                          startNewFromTemplate(DOC_TEMPLATES[0]);
                          onRefresh();
                        }
                      })
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-flag-red bg-white text-flag-red hover:bg-flag-red hover:text-white"
                  >
                    <MaterialIcon name="delete" className="text-[17px]" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {/* Signature Pad Modal */}
      {showSignModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSignModal(false);
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-[28px] border-2 border-[#111111] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#111111]">
                Signature électronique Pajkom
              </h2>
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-canvas"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Nom du signataire (optionnel)
              </span>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Ex : Direction Pajkom"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-surface-variant-text">
                Dessinez votre signature ci-dessous (souris ou doigt) :
              </span>
              <canvas
                ref={canvasRef}
                width={480}
                height={180}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="h-44 w-full touch-none rounded-2xl border-2 border-dashed border-[#111111]/40 bg-white"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={clearSignatureCanvas}
                className="min-h-10 rounded-full border border-outline-variant bg-white px-4 text-xs font-semibold text-[#111111]"
              >
                Effacer
              </button>
              <button
                type="button"
                disabled={!hasStroke || isPending}
                onClick={handleApplySignature}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-comoros-green px-5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <MaterialIcon name="verified" className="text-[18px]" />
                <span>Valider &amp; Apposer la signature</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

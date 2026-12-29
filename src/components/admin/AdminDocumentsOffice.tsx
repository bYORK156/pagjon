"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deleteAdminDocumentAction,
  saveAdminDocumentAction,
  signAdminDocumentAction,
  updateAdminDocumentStatusAction,
} from "@/lib/actions/admin-office";
import { cn } from "@/lib/utils";
import type {
  AdminDocStatus,
  AdminDocType,
  AdminDocumentRow,
} from "@/types/database";

interface AdminDocumentsOfficeProps {
  documents: AdminDocumentRow[];
  adminEmail: string;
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
    label: "Contrat Sponsoring Pro",
    doc_type: "contract",
    title: "Contrat de Sponsoring Fiche Pro — Pajkom",
    amount_kmf: 15000,
    content: `CONTRAT DE MISE EN AVANT SPONSORISÉE — PAJKOM COMORES

Entre :
- Pajkom — Pages Jaunes des Comores (bonjour@pajkom.com)
- Et l'Annonceur : [Nom de l'entreprise / Artisan], [Ville / Île], Tél : [+269 ...]

OBJET :
Mise en avant sponsorisée de la fiche professionnelle en tête des résultats et badge visuel sur pajkom.com.

DURÉE & TARIF :
- Durée : 30 jours (ou 90 jours) à compter de l'activation
- Montant convenu : 15 000 KMF (≈ 30,50 €)
- Mode de règlement : Mobile Money / Espèces / Virement EUR

ENGAGEMENTS :
Pajkom garantit la visibilité prioritaire et le suivi des clics de contact. L'annonceur garantit l'exactitude des informations publiées.

Fait à Moroni, le ${new Date().toLocaleDateString("fr-FR")}`,
  },
  {
    label: "Bon de Commande Pub",
    doc_type: "contract",
    title: "Bon de Commande Bannière Publicitaire",
    amount_kmf: 50000,
    content: `BON DE COMMANDE — RÉGIE PUBLICITAIRE PAJKOM

Annonceur : [Société / Marque]
Contact : [Nom & WhatsApp]
Emplacement réservé : [Accueil home_top / Catégorie category_top]
Période d'affichage : Du [JJ/MM/AAAA] au [JJ/MM/AAAA]
URL de redirection : [https://...]
Montant net : 50 000 KMF (≈ 101,60 €)

Inclus : Hébergement direct zéro script tiers + rapport de clics en fin de campagne.

Bon pour accord :`,
  },
  {
    label: "Convention Partenariat",
    doc_type: "contract",
    title: "Convention Partenariat Librairie / Poste — Annuaire Papier",
    amount_kmf: null,
    content: `CONVENTION DE DISTRIBUTION — ANNUAIRE PHYSIQUE PAJKOM

Partenaire distributeur : [Nom Librairie / Point Relais / Poste]
Localisation : [Moroni / Mutsamudu / Fomboni]

ARTICLE 1 — OBJET :
Dépôt-vente et distribution de l'édition imprimée officielle des Pages Jaunes des Comores (Pajkom).

ARTICLE 2 — CONDITIONS :
- Nombre d'exemplaires remis : [XX]
- Prix public conseillé : [X XXX] KMF
- Commission partenaire : [XX]%

Fait en deux exemplaires originaux.`,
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
2. Création visuelle fiche & photos ..................... 10 000 KMF

TOTAL NET À PAYER : 25 000 KMF (soit ≈ 50,80 €)
Règlement : Holo / Mvola / Espèces / Virement bancaire.`,
  },
  {
    label: "Compte-rendu Direction",
    doc_type: "report",
    title: `Compte-rendu Comité Direction — ${new Date().toLocaleDateString("fr-FR")}`,
    amount_kmf: null,
    content: `COMPTE-RENDU — COMITÉ DE PILOTAGE PAJKOM

Date : ${new Date().toLocaleDateString("fr-FR")}
Participants : [Noms]

1. ÉTAT DES PUBLICATIONS & MODÉRATION
- Nouvelles fiches validées :
- Points de vigilance / signalements :

2. DÉVELOPPEMENT COMMERCIAL & PUBLICITÉ
- Prospects sponsors contactés :
- Campagnes bannières actives :

3. DÉCISIONS & PROCHAINES ACTIONS
- [ ] Action 1 :
- [ ] Action 2 :`,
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

export function AdminDocumentsOffice({
  documents,
  adminEmail,
  onRefresh,
  onNotify,
}: AdminDocumentsOfficeProps) {
  const nonSheetDocs = documents.filter((d) => d.doc_type !== "spreadsheet");
  const [statusFilter, setStatusFilter] = useState<AdminDocStatus | "all">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    nonSheetDocs[0]?.id ?? null,
  );

  // Editor fields
  const [docId, setDocId] = useState<string | undefined>(nonSheetDocs[0]?.id);
  const [title, setTitle] = useState(
    nonSheetDocs[0]?.title ?? "Nouveau document Pajkom",
  );
  const [docType, setDocType] = useState<AdminDocType>(
    nonSheetDocs[0]?.doc_type ?? "document",
  );
  const [status, setStatus] = useState<AdminDocStatus>(
    nonSheetDocs[0]?.status ?? "draft",
  );
  const [content, setContent] = useState(nonSheetDocs[0]?.content ?? "");
  const [amountKmf, setAmountKmf] = useState(
    nonSheetDocs[0]?.amount_kmf ? String(nonSheetDocs[0].amount_kmf) : "",
  );
  const [sharedWith, setSharedWith] = useState(
    nonSheetDocs[0]?.shared_with ?? "",
  );
  const [signatureUrl, setSignatureUrl] = useState<string | null>(
    nonSheetDocs[0]?.signature_data_url ?? null,
  );
  const [signedBy, setSignedBy] = useState<string | null>(
    nonSheetDocs[0]?.signed_by ?? null,
  );
  const [signedAt, setSignedAt] = useState<string | null>(
    nonSheetDocs[0]?.signed_at ?? null,
  );

  // Signature pad modal
  const [showSignModal, setShowSignModal] = useState(false);
  const [signerName, setSignerName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  const [isPending, startTransition] = useTransition();

  const filteredDocs = nonSheetDocs.filter((doc) => {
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
    setSharedWith(doc.shared_with ?? "");
    setSignatureUrl(doc.signature_data_url);
    setSignedBy(doc.signed_by);
    setSignedAt(doc.signed_at);
  }

  function startNewFromTemplate(tpl?: (typeof DOC_TEMPLATES)[number]) {
    setSelectedId(null);
    setDocId(undefined);
    setTitle(tpl?.title ?? "Nouveau document interne");
    setDocType(tpl?.doc_type ?? "document");
    setStatus("draft");
    setContent(tpl?.content ?? "");
    setAmountKmf(tpl?.amount_kmf ? String(tpl.amount_kmf) : "");
    setSharedWith("");
    setSignatureUrl(null);
    setSignedBy(null);
    setSignedAt(null);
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

  function handlePrintPdf() {
    const printWin = window.open("", "_blank", "width=840,height=900");
    if (!printWin) return;
    const escapedContent = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const escapedTitle = title
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    printWin.document.write(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>${escapedTitle} — Pajkom</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111; padding: 40px; max-width: 780px; margin: auto; }
  header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 14px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 800; }
  .badge { background: #ffd100; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  h1 { font-size: 22px; margin: 0 0 16px; }
  pre { white-space: pre-wrap; font-family: inherit; line-height: 1.65; font-size: 14px; }
  .sig { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 16px; }
  .sig img { max-height: 90px; border: 1px solid #ddd; border-radius: 8px; padding: 6px; }
</style>
</head>
<body>
  <header>
    <div class="brand">PAJKOM · Pages Jaunes des Comores</div>
    <div class="badge">${STATUS_BADGES[status].label}</div>
  </header>
  <h1>${escapedTitle}</h1>
  ${amountKmf ? `<p><strong>Montant :</strong> ${Number(amountKmf).toLocaleString("fr-FR")} KMF</p>` : ""}
  <pre>${escapedContent}</pre>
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

  function handleDownloadTxt() {
    const blob = new Blob([`${title}\n\n${content}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "document"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleShareWhatsApp() {
    const summary = `*${title}* (Pajkom)\n\n${content.slice(0, 700)}${content.length > 700 ? "..." : ""}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(summary)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function handleCopyShare() {
    try {
      await navigator.clipboard.writeText(`${title}\n\n${content}`);
      onNotify("success", "Contenu du document copié dans le presse-papiers.");
    } catch {
      onNotify("error", "Impossible de copier automatiquement.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Templates Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Pajkom Office — Documents, Contrats &amp; Signatures
          </h1>
          <p className="text-sm text-surface-variant-text">
            Rédigez, signez électroniquement, exportez en PDF, partagez et
            archivez vos documents métier.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startNewFromTemplate()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-xs font-semibold text-charcoal-deep"
        >
          <MaterialIcon name="note_add" className="text-[18px]" />
          <span>Nouveau document</span>
        </button>
      </div>

      {/* Quick Pajkom Templates */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-surface-variant-text">
          Modèles rapides :
        </span>
        {DOC_TEMPLATES.map((tpl) => (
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

      {/* Main Split: Left Document Library + Right Editor */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Documents List & Archives */}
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

          <div className="flex max-h-[520px] flex-col gap-2 overflow-y-auto pr-1">
            {filteredDocs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-outline-variant p-6 text-center text-xs text-muted-gray">
                Aucun document ici. Cliquez sur un modèle rapide ou « Nouveau
                document » pour commencer.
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
                    <p className="line-clamp-2 text-[11px] text-surface-variant-text">
                      {doc.content || "Document vide"}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-muted-gray tabular-nums">
                      <span>
                        {new Date(doc.updated_at).toLocaleDateString("fr-FR")}
                      </span>
                      {doc.amount_kmf ? (
                        <span className="font-semibold text-[#111111]">
                          {doc.amount_kmf.toLocaleString("fr-FR")} KMF
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Document Editor + Signature + Sharing */}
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
              <span className="text-xs font-semibold text-[#111111]">Type</span>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as AdminDocType)}
                className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm font-medium"
              >
                <option value="document">Document / Facture</option>
                <option value="contract">Contrat / Convention</option>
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
                placeholder="Ex : partenaire@exemple.km, équipe Moroni..."
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs"
              />
            </label>
          </div>

          <textarea
            rows={13}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Rédigez votre contrat, facture, rapport ou note officielle ici..."
            className="w-full rounded-2xl border border-outline-variant bg-surface-canvas/60 p-4 font-sans text-sm leading-relaxed text-[#111111] focus:border-deep-charcoal focus:bg-white"
          />

          {/* Existing Electronic Signature Preview */}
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

          {/* Toolbar Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={handleSave}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-5 text-xs font-semibold text-charcoal-deep"
              >
                <MaterialIcon name="save" className="text-[18px]" />
                <span>Enregistrer</span>
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowSignModal(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
              >
                <MaterialIcon name="draw" className="text-[18px]" />
                <span>Signer</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                <MaterialIcon name="print" className="text-[17px]" />
                <span>Imprimer / PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                <MaterialIcon name="download" className="text-[17px]" />
                <span>.TXT</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                title="Partager via WhatsApp"
                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-whatsapp px-3.5 text-xs font-semibold text-white"
              >
                <MaterialIcon name="share" className="text-[16px]" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShare}
                title="Copier le document"
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
              >
                <MaterialIcon name="content_copy" className="text-[15px]" />
                <span>Copier</span>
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
                          startNewFromTemplate();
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

      {/* Electronic Signature Pad Modal */}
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

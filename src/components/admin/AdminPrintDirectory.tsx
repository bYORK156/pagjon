"use client";

import { useMemo, useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deletePrintDirectoryEntryAction,
  importListingsToPrintDirectoryAction,
  savePrintDirectoryEntryAction,
} from "@/lib/actions/admin-office";
import {
  exportCsvFile,
  exportMarkdownFile,
  exportXlsxFile,
} from "@/lib/office-export";
import { cn, getIslandBadgeWashClass } from "@/lib/utils";
import type {
  AdminAssetRow,
  CategoryRow,
  PrintDirectoryEntryRow,
  PrintEntryStatus,
  PrintFormatTier,
  PrintIslandCode,
  PrintPaymentStatus,
} from "@/types/database";

interface AdminPrintDirectoryProps {
  entries: PrintDirectoryEntryRow[];
  categories: CategoryRow[];
  assets: AdminAssetRow[];
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const PRINT_ISLANDS: ReadonlyArray<{ code: PrintIslandCode; label: string }> = [
  { code: "ngazidja", label: "Ngazidja (Grande Comore)" },
  { code: "ndzuwani", label: "Ndzuwani (Anjouan)" },
  { code: "mwali", label: "Mwali (Mohéli)" },
  { code: "maore", label: "Maore (Mayotte)" },
  { code: "diaspora", label: "Diaspora / International" },
];

const FORMAT_LABELS: Record<PrintFormatTier, string> = {
  standard: "Ligne standard",
  encadre: "Bloc encadré",
  quart_page: "1/4 de page",
  demi_page: "1/2 page",
  pleine_page: "Pleine page",
};

const PRINT_STATUS_LABELS: Record<
  PrintEntryStatus,
  { label: string; badgeClass: string }
> = {
  a_verifier: {
    label: "À vérifier",
    badgeClass: "bg-sun-gold-soft text-charcoal-deep",
  },
  pret_impression: {
    label: "Prêt impression",
    badgeClass: "bg-flag-blue text-flag-blue-ink",
  },
  bon_a_tirer: {
    label: "Bon à tirer (BAT)",
    badgeClass: "bg-comoros-green text-white",
  },
  exclu: {
    label: "Exclu",
    badgeClass: "bg-deep-charcoal/15 text-[#111111]",
  },
};

const PAYMENT_LABELS: Record<PrintPaymentStatus, string> = {
  gratuit: "Gratuit",
  devis: "Devis envoyé",
  paye: "Payé",
};

export function AdminPrintDirectory({
  entries,
  categories,
  assets,
  onRefresh,
  onNotify,
}: AdminPrintDirectoryProps) {
  const logoAssets = assets.filter((a) => a.mime_type.startsWith("image/"));
  const [viewMode, setViewMode] = useState<"table" | "preview">("table");
  const [showForm, setShowForm] = useState(entries.length === 0);
  const [search, setSearch] = useState("");
  const [filterIsland, setFilterIsland] = useState<PrintIslandCode | "all">(
    "all",
  );
  const [filterStatus, setFilterStatus] = useState<PrintEntryStatus | "all">(
    "all",
  );
  const [filterFormat, setFilterFormat] = useState<PrintFormatTier | "all">(
    "all",
  );
  const [editionYear, setEditionYear] = useState(2027);

  // Form state (full Yellow Pages contact block)
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [categoryName, setCategoryName] = useState(
    categories[0]?.name_fr ?? "Artisans & Bâtiment",
  );
  const [specialty, setSpecialty] = useState("");
  const [island, setIsland] = useState<PrintIslandCode>("ngazidja");
  const [city, setCity] = useState("Moroni");
  const [neighborhood, setNeighborhood] = useState("");
  const [addressLandmark, setAddressLandmark] = useState("");
  const [poBox, setPoBox] = useState("");
  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [socialHandle, setSocialHandle] = useState("");
  const [openingHours, setOpeningHours] = useState("Lun–Sam · 8h–17h");
  const [shortDescription, setShortDescription] = useState("");
  const [servicesTags, setServicesTags] = useState("");
  const [formatTier, setFormatTier] = useState<PrintFormatTier>("standard");
  const [printStatus, setPrintStatus] =
    useState<PrintEntryStatus>("a_verifier");
  const [paymentStatus, setPaymentStatus] =
    useState<PrintPaymentStatus>("gratuit");
  const [amountKmf, setAmountKmf] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  const [isPending, startTransition] = useTransition();

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .filter((e) => {
        if (filterIsland !== "all" && e.island !== filterIsland) return false;
        if (filterStatus !== "all" && e.print_status !== filterStatus)
          return false;
        if (filterFormat !== "all" && e.format_tier !== filterFormat)
          return false;
        if (
          q &&
          !`${e.company_name} ${e.category_name} ${e.specialty ?? ""} ${e.city} ${e.neighborhood ?? ""} ${e.phone_primary} ${e.email ?? ""}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.island !== b.island) return a.island.localeCompare(b.island);
        if (a.category_name !== b.category_name)
          return a.category_name.localeCompare(b.category_name, "fr");
        return a.company_name.localeCompare(b.company_name, "fr");
      });
  }, [entries, search, filterIsland, filterStatus, filterFormat]);

  const stats = useMemo(() => {
    const readyCount = entries.filter(
      (e) =>
        e.print_status === "pret_impression" ||
        e.print_status === "bon_a_tirer",
    ).length;
    const paidEntries = entries.filter((e) => e.payment_status === "paye");
    const revenueKmf = paidEntries.reduce(
      (sum, e) => sum + (e.amount_kmf ?? 0),
      0,
    );
    const categoriesCovered = new Set(entries.map((e) => e.category_name)).size;
    return {
      total: entries.length,
      readyCount,
      paidCount: paidEntries.length,
      revenueKmf,
      categoriesCovered,
    };
  }, [entries]);

  // Grouped for print block preview (Island -> Category -> Entries)
  const groupedForPrint = useMemo(() => {
    const map = new Map<string, Map<string, PrintDirectoryEntryRow[]>>();
    for (const entry of filteredEntries) {
      if (entry.print_status === "exclu") continue;
      const islLabel =
        PRINT_ISLANDS.find((i) => i.code === entry.island)?.label ??
        entry.island;
      if (!map.has(islLabel)) map.set(islLabel, new Map());
      const catMap = map.get(islLabel)!;
      if (!catMap.has(entry.category_name)) catMap.set(entry.category_name, []);
      catMap.get(entry.category_name)!.push(entry);
    }
    return map;
  }, [filteredEntries]);

  function resetForm(keepContext = true) {
    setEditId(undefined);
    setCompanyName("");
    setContactPerson("");
    setSpecialty("");
    if (!keepContext) {
      setCategoryName(categories[0]?.name_fr ?? "Artisans & Bâtiment");
      setIsland("ngazidja");
      setCity("Moroni");
    }
    setNeighborhood("");
    setAddressLandmark("");
    setPoBox("");
    setPhonePrimary("");
    setPhoneSecondary("");
    setWhatsappNumber("");
    setEmail("");
    setWebsite("");
    setSocialHandle("");
    setOpeningHours("Lun–Sam · 8h–17h");
    setShortDescription("");
    setServicesTags("");
    setFormatTier("standard");
    setPrintStatus("a_verifier");
    setPaymentStatus("gratuit");
    setAmountKmf("");
    setLogoUrl("");
    setInternalNotes("");
  }

  function loadForEdit(entry: PrintDirectoryEntryRow) {
    setEditId(entry.id);
    setEditionYear(entry.edition_year);
    setCompanyName(entry.company_name);
    setContactPerson(entry.contact_person ?? "");
    setCategoryName(entry.category_name);
    setSpecialty(entry.specialty ?? "");
    setIsland(entry.island);
    setCity(entry.city);
    setNeighborhood(entry.neighborhood ?? "");
    setAddressLandmark(entry.address_landmark ?? "");
    setPoBox(entry.po_box ?? "");
    setPhonePrimary(entry.phone_primary);
    setPhoneSecondary(entry.phone_secondary ?? "");
    setWhatsappNumber(entry.whatsapp_number ?? "");
    setEmail(entry.email ?? "");
    setWebsite(entry.website ?? "");
    setSocialHandle(entry.social_handle ?? "");
    setOpeningHours(entry.opening_hours ?? "");
    setShortDescription(entry.short_description ?? "");
    setServicesTags(entry.services_tags ?? "");
    setFormatTier(entry.format_tier);
    setPrintStatus(entry.print_status);
    setPaymentStatus(entry.payment_status);
    setAmountKmf(entry.amount_kmf !== null ? String(entry.amount_kmf) : "");
    setLogoUrl(entry.logo_url ?? "");
    setInternalNotes(entry.internal_notes ?? "");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const parsedAmount = amountKmf.trim()
        ? Math.max(0, Math.round(Number(amountKmf)))
        : null;
      const res = await savePrintDirectoryEntryAction({
        id: editId,
        edition_year: editionYear,
        company_name: companyName,
        contact_person: contactPerson || null,
        category_name: categoryName,
        specialty: specialty || null,
        island,
        city,
        neighborhood: neighborhood || null,
        address_landmark: addressLandmark || null,
        po_box: poBox || null,
        phone_primary: phonePrimary,
        phone_secondary: phoneSecondary || null,
        whatsapp_number: whatsappNumber || null,
        email: email || null,
        website: website || null,
        social_handle: socialHandle || null,
        opening_hours: openingHours || null,
        short_description: shortDescription || null,
        services_tags: servicesTags || null,
        format_tier: formatTier,
        print_status: printStatus,
        payment_status: paymentStatus,
        amount_kmf: Number.isFinite(parsedAmount) ? parsedAmount : null,
        logo_url: logoUrl || null,
        internal_notes: internalNotes || null,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success) {
        resetForm(true);
        onRefresh();
      }
    });
  }

  function buildExportRows(): string[][] {
    const header = [
      "Édition",
      "Île",
      "Rubrique / Catégorie",
      "Raison sociale",
      "Spécialité",
      "Gérant / Contact",
      "Ville",
      "Quartier",
      "Adresse & Repère",
      "Boîte Postale",
      "Téléphone 1",
      "Téléphone 2",
      "WhatsApp",
      "Email",
      "Site Web",
      "Réseaux sociaux",
      "Horaires",
      "Description imprimable",
      "Services / Mots-clés",
      "Format encart",
      "Statut impression",
      "Paiement",
      "Montant KMF",
    ];
    const rows = filteredEntries.map((e) => [
      String(e.edition_year),
      PRINT_ISLANDS.find((i) => i.code === e.island)?.label ?? e.island,
      e.category_name,
      e.company_name,
      e.specialty ?? "",
      e.contact_person ?? "",
      e.city,
      e.neighborhood ?? "",
      e.address_landmark ?? "",
      e.po_box ?? "",
      e.phone_primary,
      e.phone_secondary ?? "",
      e.whatsapp_number ?? "",
      e.email ?? "",
      e.website ?? "",
      e.social_handle ?? "",
      e.opening_hours ?? "",
      e.short_description ?? "",
      e.services_tags ?? "",
      FORMAT_LABELS[e.format_tier],
      PRINT_STATUS_LABELS[e.print_status].label,
      PAYMENT_LABELS[e.payment_status],
      e.amount_kmf !== null ? String(e.amount_kmf) : "0",
    ]);
    return [header, ...rows];
  }

  function handleExportExcel() {
    exportXlsxFile(
      `pajkom-annuaire-papier-${editionYear}`,
      `Annuaire ${editionYear}`,
      buildExportRows(),
    );
    onNotify("success", "Fichier Excel (.xlsx) de l'annuaire papier généré !");
  }

  function handleExportCsv() {
    exportCsvFile(`pajkom-annuaire-papier-${editionYear}`, buildExportRows());
    onNotify("success", "Fichier CSV de l'annuaire papier téléchargé !");
  }

  function handleExportMarkdown() {
    const lines: string[] = [
      `# Annuaire Papier Pajkom — Pages Jaunes des Comores (Édition ${editionYear})`,
      ``,
      `Exporté le ${new Date().toLocaleDateString("fr-FR")} · ${filteredEntries.length} contact(s) professionnel(s).`,
      ``,
    ];

    groupedForPrint.forEach((catMap, islandLabel) => {
      lines.push(`## ${islandLabel}`, ``);
      catMap.forEach((items, cat) => {
        lines.push(`### ${cat}`, ``);
        for (const item of items) {
          lines.push(
            `#### ${item.company_name}${item.format_tier !== "standard" ? ` [${FORMAT_LABELS[item.format_tier]}]` : ""}`,
          );
          if (item.specialty) lines.push(`*${item.specialty}*`);
          const addr = [
            item.address_landmark,
            item.neighborhood,
            item.city,
            item.po_box ? `BP ${item.po_box}` : null,
          ]
            .filter(Boolean)
            .join(" — ");
          if (addr) lines.push(`- **Adresse** : ${addr}`);
          const phones = [item.phone_primary, item.phone_secondary]
            .filter(Boolean)
            .join(" / ");
          lines.push(`- **Tél.** : ${phones}`);
          if (item.whatsapp_number)
            lines.push(`- **WhatsApp** : ${item.whatsapp_number}`);
          if (item.email) lines.push(`- **Email** : ${item.email}`);
          if (item.website) lines.push(`- **Web** : ${item.website}`);
          if (item.opening_hours)
            lines.push(`- **Horaires** : ${item.opening_hours}`);
          if (item.short_description)
            lines.push(`- **Activité** : ${item.short_description}`);
          lines.push(``);
        }
      });
    });

    exportMarkdownFile(
      `pajkom-annuaire-papier-${editionYear}`,
      lines.join("\n"),
    );
    onNotify("success", "Fichier Markdown (.md) de l'annuaire papier généré !");
  }

  function handleExportPrintPdf() {
    const win = window.open("", "_blank", "width=980,height=900");
    if (!win) return;

    const esc = (s: string | null | undefined) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    let sectionsHtml = "";
    groupedForPrint.forEach((catMap, islandLabel) => {
      sectionsHtml += `<h2 class="island">${esc(islandLabel)}</h2>`;
      catMap.forEach((items, cat) => {
        sectionsHtml += `<h3 class="cat">${esc(cat)}</h3><div class="cols">`;
        for (const item of items) {
          const isHighlight = item.format_tier !== "standard";
          sectionsHtml += `<article class="card ${isHighlight ? "encadre" : ""}">
            <div class="card-head">
              <div>
                <div class="name">${esc(item.company_name)}</div>
                ${item.specialty ? `<div class="spec">${esc(item.specialty)}</div>` : ""}
              </div>
              ${item.logo_url ? `<img src="${esc(item.logo_url)}" class="logo" alt="" />` : ""}
            </div>
            ${item.short_description ? `<p class="desc">${esc(item.short_description)}</p>` : ""}
            <p class="meta"><strong>Tél. :</strong> ${esc(item.phone_primary)}${item.phone_secondary ? ` / ${esc(item.phone_secondary)}` : ""}</p>
            ${item.whatsapp_number ? `<p class="meta"><strong>WhatsApp :</strong> ${esc(item.whatsapp_number)}</p>` : ""}
            <p class="meta"><strong>Adresse :</strong> ${esc([item.address_landmark, item.neighborhood, item.city, item.po_box ? `BP ${item.po_box}` : ""].filter(Boolean).join(", "))}</p>
            ${item.opening_hours ? `<p class="meta"><strong>Horaires :</strong> ${esc(item.opening_hours)}</p>` : ""}
            ${item.email || item.website ? `<p class="meta">${esc([item.email, item.website].filter(Boolean).join(" · "))}</p>` : ""}
          </article>`;
        }
        sectionsHtml += `</div>`;
      });
    });

    win.document.write(`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Annuaire Papier Pajkom ${editionYear}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111; margin: 28px; }
  .cover { border-bottom: 3px solid #111; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: baseline; }
  .cover h1 { margin: 0; font-size: 24px; }
  .cover span { background: #ffd100; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .island { background: #232323; color: #ffd100; padding: 8px 14px; border-radius: 8px; font-size: 16px; margin: 24px 0 12px; }
  .cat { border-bottom: 2px solid #006d31; color: #006d31; padding-bottom: 4px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; margin: 16px 0 10px; }
  .cols { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .card { border: 1px solid #d4d4d4; border-radius: 8px; padding: 10px 12px; break-inside: avoid; }
  .card.encadre { border: 2px solid #111; background: #fff9dc; }
  .card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .logo { max-height: 36px; max-width: 80px; object-fit: contain; }
  .name { font-weight: 800; font-size: 13px; }
  .spec { font-size: 11px; color: #006d31; font-weight: 600; }
  .desc { font-size: 11px; margin: 4px 0; color: #333; }
  .meta { font-size: 11px; margin: 2px 0; line-height: 1.35; }
</style></head><body>
  <div class="cover">
    <h1>PAJKOM — Pages Jaunes des Comores (Maquette Papier)</h1>
    <span>Édition ${editionYear} · ${filteredEntries.length} contacts</span>
  </div>
  ${sectionsHtml || "<p>Aucun contact prêt pour l'impression.</p>"}
</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Constructeur Annuaire Papier — Pages Jaunes {editionYear}
          </h1>
          <p className="text-sm text-surface-variant-text">
            Nourrissez au fil de l&apos;eau votre fichier maître complet
            (blocs contacts prêts pour l&apos;imprimeur) et exportez en Excel,
            CSV, PDF ou Markdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res =
                  await importListingsToPrintDirectoryAction(editionYear);
                onNotify(res.success ? "success" : "error", res.message);
                if (res.success) onRefresh();
              })
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
          >
            <MaterialIcon name="sync" className="text-[17px]" />
            <span>Importer Pros du site</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm(true);
              setShowForm((v) => !v);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon
              name={showForm ? "expand_less" : "person_add"}
              className="text-[18px]"
            />
            <span>{showForm ? "Masquer formulaire" : "Ajouter un contact"}</span>
          </button>
        </div>
      </div>

      {/* Print Progress KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <article className="rounded-[22px] border border-outline-variant bg-white p-4">
          <p className="text-xs font-semibold text-surface-variant-text">
            Contacts dans l&apos;annuaire
          </p>
          <p className="mt-1 text-2xl font-bold text-[#111111] tabular-nums">
            {stats.total}
          </p>
          <p className="text-[11px] text-muted-gray">
            {stats.categoriesCovered} rubrique(s) couverte(s)
          </p>
        </article>
        <article className="rounded-[22px] border border-outline-variant bg-white p-4">
          <p className="text-xs font-semibold text-surface-variant-text">
            Prêts / Bon à tirer (BAT)
          </p>
          <p className="mt-1 text-2xl font-bold text-comoros-green tabular-nums">
            {stats.readyCount}
          </p>
          <p className="text-[11px] text-muted-gray">
            {stats.total > 0
              ? Math.round((stats.readyCount / stats.total) * 100)
              : 0}
            % prêts à imprimer
          </p>
        </article>
        <article className="rounded-[22px] border border-outline-variant bg-white p-4">
          <p className="text-xs font-semibold text-surface-variant-text">
            Encarts payants validés
          </p>
          <p className="mt-1 text-2xl font-bold text-[#111111] tabular-nums">
            {stats.paidCount}
          </p>
          <p className="text-[11px] text-muted-gray">
            Encadrés, 1/4, 1/2 et pleines pages
          </p>
        </article>
        <article className="rounded-[22px] border-2 border-[#111111] bg-deep-charcoal p-4 text-white">
          <p className="text-xs font-semibold text-dark-surface-variant-text">
            Recettes Papier encaissées
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-sun-gold tabular-nums">
            {stats.revenueKmf.toLocaleString("fr-FR")} KMF
          </p>
          <p className="text-[11px] text-dark-surface-variant-text">
            ≈ {Math.round(stats.revenueKmf / 492).toLocaleString("fr-FR")} €
          </p>
        </article>
      </section>

      {/* Complete Contact Block Form */}
      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 md:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
            <h2 className="text-base font-semibold text-[#111111]">
              {editId
                ? `Modifier le bloc contact : ${companyName}`
                : "Nouveau bloc contact Pages Jaunes"}
            </h2>
            {editId ? (
              <button
                type="button"
                onClick={() => resetForm(false)}
                className="text-xs font-semibold text-flag-red hover:underline"
              >
                Annuler l&apos;édition
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-semibold">
                Raison sociale / Nom entreprise *
              </span>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex : Pharmacie Centrale Volo-Volo"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm font-semibold"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Rubrique / Catégorie *
              </span>
              <input
                type="text"
                list="print-categories-datalist"
                required
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
              <datalist id="print-categories-datalist">
                {categories.map((c) => (
                  <option key={c.id} value={c.name_fr} />
                ))}
              </datalist>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Spécialité / Sous-activité
              </span>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Ex : Garde 24h/24, Parapharmacie"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Gérant / Contact</span>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Ex : Dr. Ahmed Said"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Île *</span>
              <select
                value={island}
                onChange={(e) => setIsland(e.target.value as PrintIslandCode)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              >
                {PRINT_ISLANDS.map((i) => (
                  <option key={i.code} value={i.code}>
                    {i.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Ville *</span>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex : Moroni, Mutsamudu, Fomboni"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Quartier</span>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ex : Oasis, Volo-Volo, Hombo"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-semibold">
                Adresse complète &amp; Repère physique
              </span>
              <input
                type="text"
                value={addressLandmark}
                onChange={(e) => setAddressLandmark(e.target.value)}
                placeholder="Ex : Route de la Corniche, face à la station..."
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Boîte Postale (BP)</span>
              <input
                type="text"
                value={poBox}
                onChange={(e) => setPoBox(e.target.value)}
                placeholder="Ex : BP 412 Moroni"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Horaires d&apos;ouverture
              </span>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                placeholder="Ex : Lun–Sam 8h–18h"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Téléphone principal *
              </span>
              <input
                type="text"
                required
                value={phonePrimary}
                onChange={(e) => setPhonePrimary(e.target.value)}
                placeholder="+269 773 XX XX"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Téléphone secondaire
              </span>
              <input
                type="text"
                value={phoneSecondary}
                onChange={(e) => setPhoneSecondary(e.target.value)}
                placeholder="+269 3XX XX XX"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Numéro WhatsApp</span>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+269 ..."
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@entreprise.km"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Site web</span>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Réseaux sociaux</span>
              <input
                type="text"
                value={socialHandle}
                onChange={(e) => setSocialHandle(e.target.value)}
                placeholder="@entreprise.km (FB / IG)"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-semibold">
                Services / Mots-clés (séparés par virgule)
              </span>
              <input
                type="text"
                value={servicesTags}
                onChange={(e) => setServicesTags(e.target.value)}
                placeholder="Ex : Dépannage, Devis gratuit, Livraison inter-îles"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-4">
              <span className="text-xs font-semibold">
                Texte imprimable du bloc contact (description courte)
              </span>
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Présentation concise telle qu'elle sera imprimée dans l'annuaire papier..."
                className="rounded-xl border border-outline-variant bg-surface-canvas p-3 text-sm"
              />
            </label>

            {/* Print layout & billing fields */}
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Format encart papier</span>
              <select
                value={formatTier}
                onChange={(e) =>
                  setFormatTier(e.target.value as PrintFormatTier)
                }
                className="min-h-10 rounded-xl border border-outline-variant bg-sun-gold-soft px-3 text-xs font-semibold"
              >
                {Object.entries(FORMAT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Statut impression</span>
              <select
                value={printStatus}
                onChange={(e) =>
                  setPrintStatus(e.target.value as PrintEntryStatus)
                }
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
              >
                {Object.entries(PRINT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Paiement &amp; KMF</span>
              <div className="flex gap-1.5">
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as PrintPaymentStatus)
                  }
                  className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-2 text-xs font-semibold"
                >
                  <option value="gratuit">Gratuit</option>
                  <option value="devis">Devis</option>
                  <option value="paye">Payé</option>
                </select>
                <input
                  type="number"
                  value={amountKmf}
                  onChange={(e) => setAmountKmf(e.target.value)}
                  placeholder="KMF"
                  className="min-h-10 w-full rounded-xl border border-outline-variant bg-surface-canvas px-2.5 font-mono text-xs tabular-nums"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">
                Logo entreprise (Galerie)
              </span>
              <select
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-2.5 text-xs"
              >
                <option value="">Sans logo</option>
                {logoAssets.map((a) => (
                  <option key={a.id} value={a.public_url}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
              <span className="text-xs font-semibold">
                Notes internes (non imprimées)
              </span>
              <input
                type="text"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Ex : Relancer jeudi pour validation BAT + logo vectoriel"
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs"
              />
            </label>

            <div className="flex items-end justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-sun-gold px-5 text-xs font-bold text-charcoal-deep"
              >
                <MaterialIcon name="save" className="text-[18px]" />
                <span>
                  {editId ? "Mettre à jour ce contact" : "Enregistrer le contact"}
                </span>
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Toolbar: Search, Filters, View Switcher & 4-Format Exports */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-outline-variant bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-deep-charcoal p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "min-h-9 rounded-full px-4",
                viewMode === "table"
                  ? "bg-sun-gold text-charcoal-deep"
                  : "text-white",
              )}
            >
              Base éditable ({filteredEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={cn(
                "min-h-9 rounded-full px-4",
                viewMode === "preview"
                  ? "bg-sun-gold text-charcoal-deep"
                  : "text-white",
              )}
            >
              Aperçu Blocs Papier
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-surface-variant-text">
              Exporter l&apos;annuaire :
            </span>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-comoros-green px-3.5 text-xs font-semibold text-white"
            >
              <MaterialIcon name="table_view" className="text-[15px]" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-9 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={handleExportPrintPdf}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-deep-charcoal px-3.5 text-xs font-semibold text-sun-gold"
            >
              <MaterialIcon name="print" className="text-[15px]" />
              <span>PDF Maquette</span>
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="min-h-9 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
            >
              Markdown (.md)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-canvas px-3.5 lg:col-span-5">
            <MaterialIcon
              name="search"
              className="text-[17px] text-surface-variant-text"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher entreprise, rubrique, ville, tél..."
              className="min-h-9 w-full border-0 bg-transparent text-xs focus:ring-0"
            />
          </div>

          <select
            value={filterIsland}
            onChange={(e) =>
              setFilterIsland(e.target.value as PrintIslandCode | "all")
            }
            className="min-h-9 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold lg:col-span-3"
          >
            <option value="all">Toutes les îles</option>
            {PRINT_ISLANDS.map((i) => (
              <option key={i.code} value={i.code}>
                {i.label}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as PrintEntryStatus | "all")
            }
            className="min-h-9 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold lg:col-span-2"
          >
            <option value="all">Tous statuts</option>
            {Object.entries(PRINT_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            value={filterFormat}
            onChange={(e) =>
              setFilterFormat(e.target.value as PrintFormatTier | "all")
            }
            className="min-h-9 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold lg:col-span-2"
          >
            <option value="all">Tous formats</option>
            {Object.entries(FORMAT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* View 1: Editable Table */}
      {viewMode === "table" ? (
        filteredEntries.length === 0 ? (
          <div className="rounded-[24px] border border-outline-variant bg-white p-10 text-center text-sm text-surface-variant-text">
            Aucun contact dans l&apos;annuaire papier pour ces filtres. Cliquez
            sur « Importer Pros du site » ou ajoutez votre premier contact
            ci-dessus !
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[24px] border-2 border-[#111111] bg-white">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead className="border-b border-outline-variant bg-surface-canvas">
                <tr>
                  <th className="px-4 py-3 font-semibold text-surface-variant-text">
                    Entreprise &amp; Coordonnées
                  </th>
                  <th className="px-4 py-3 font-semibold text-surface-variant-text">
                    Rubrique &amp; Localisation
                  </th>
                  <th className="px-4 py-3 font-semibold text-surface-variant-text">
                    Encart &amp; Statut
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-surface-variant-text">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredEntries.map((entry) => {
                  const st = PRINT_STATUS_LABELS[entry.print_status];
                  return (
                    <tr
                      key={entry.id}
                      className={cn(
                        "hover:bg-surface-canvas/50",
                        entry.format_tier !== "standard" &&
                          "bg-sun-gold-soft/35",
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {entry.logo_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={entry.logo_url}
                              alt=""
                              className="h-9 w-9 shrink-0 rounded-lg border border-outline-variant bg-white object-contain p-0.5"
                            />
                          ) : null}
                          <div>
                            <p className="font-bold text-[#111111]">
                              {entry.company_name}
                            </p>
                            <p className="text-[11px] text-surface-variant-text tabular-nums">
                              {entry.phone_primary}
                              {entry.whatsapp_number
                                ? ` · WA ${entry.whatsapp_number}`
                                : ""}
                              {entry.email ? ` · ${entry.email}` : ""}
                            </p>
                            {entry.opening_hours ? (
                              <p className="text-[10px] text-muted-gray">
                                {entry.opening_hours}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            getIslandBadgeWashClass(entry.island),
                          )}
                        >
                          {entry.island} · {entry.city}
                        </span>
                        <p className="mt-1 font-semibold text-[#111111]">
                          {entry.category_name}
                        </p>
                        {entry.address_landmark ? (
                          <p className="line-clamp-1 max-w-xs text-[11px] text-muted-gray">
                            {entry.address_landmark}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                              st.badgeClass,
                            )}
                          >
                            {st.label}
                          </span>
                          <span className="rounded-full bg-deep-charcoal px-2.5 py-0.5 text-[10px] font-semibold text-sun-gold">
                            {FORMAT_LABELS[entry.format_tier]}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-surface-variant-text tabular-nums">
                          {PAYMENT_LABELS[entry.payment_status]}
                          {entry.amount_kmf
                            ? ` · ${entry.amount_kmf.toLocaleString("fr-FR")} KMF`
                            : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadForEdit(entry)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#111111] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
                          >
                            <MaterialIcon name="edit" className="text-[15px]" />
                            <span>Éditer</span>
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            aria-label="Supprimer ce contact"
                            onClick={() =>
                              startTransition(async () => {
                                const res =
                                  await deletePrintDirectoryEntryAction(
                                    entry.id,
                                  );
                                onNotify(
                                  res.success ? "success" : "error",
                                  res.message,
                                );
                                if (res.success) onRefresh();
                              })
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-flag-red text-flag-red hover:bg-flag-red hover:text-white"
                          >
                            <MaterialIcon
                              name="delete"
                              className="text-[16px]"
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : (
        /* View 2: Visual Print Yellow Pages Block Preview */
        <div className="flex flex-col gap-5 rounded-[24px] border-2 border-[#111111] bg-white p-5 md:p-7">
          {groupedForPrint.size === 0 ? (
            <p className="py-8 text-center text-sm text-muted-gray">
              Aucun bloc contact à prévisualiser.
            </p>
          ) : (
            Array.from(groupedForPrint.entries()).map(
              ([islandLabel, catMap]) => (
                <div key={islandLabel} className="flex flex-col gap-4">
                  <h2 className="rounded-2xl bg-deep-charcoal px-4 py-2.5 text-base font-bold text-sun-gold">
                    {islandLabel}
                  </h2>
                  {Array.from(catMap.entries()).map(([cat, items]) => (
                    <div key={cat} className="flex flex-col gap-2.5">
                      <h3 className="border-b-2 border-comoros-green pb-1 text-sm font-bold uppercase tracking-wide text-comoros-green">
                        {cat}
                      </h3>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((item) => {
                          const isPaidBlock = item.format_tier !== "standard";
                          return (
                            <article
                              key={item.id}
                              onClick={() => loadForEdit(item)}
                              className={cn(
                                "cursor-pointer rounded-2xl p-3.5 transition-shadow hover:shadow-md",
                                isPaidBlock
                                  ? "border-2 border-[#111111] bg-sun-gold-soft/75"
                                  : "border border-outline-variant bg-surface-canvas/40",
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-sm font-bold text-[#111111]">
                                    {item.company_name}
                                  </h4>
                                  {item.specialty ? (
                                    <p className="text-xs font-semibold text-comoros-green">
                                      {item.specialty}
                                    </p>
                                  ) : null}
                                </div>
                                {item.logo_url ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={item.logo_url}
                                    alt=""
                                    className="h-10 max-w-[72px] rounded bg-white p-0.5 object-contain"
                                  />
                                ) : null}
                              </div>
                              {item.short_description ? (
                                <p className="mt-1.5 text-xs leading-snug text-[#111111]">
                                  {item.short_description}
                                </p>
                              ) : null}
                              <div className="mt-2 space-y-0.5 text-[11px] text-surface-variant-text">
                                <p className="font-bold text-[#111111] tabular-nums">
                                  Tél : {item.phone_primary}
                                  {item.phone_secondary
                                    ? ` / ${item.phone_secondary}`
                                    : ""}
                                </p>
                                {item.whatsapp_number ? (
                                  <p className="tabular-nums">
                                    WhatsApp : {item.whatsapp_number}
                                  </p>
                                ) : null}
                                <p>
                                  {[
                                    item.address_landmark,
                                    item.neighborhood,
                                    item.city,
                                    item.po_box ? `BP ${item.po_box}` : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" — ")}
                                </p>
                                {item.opening_hours ? (
                                  <p>Horaires : {item.opening_hours}</p>
                                ) : null}
                                {item.email || item.website ? (
                                  <p className="truncate">
                                    {[item.email, item.website]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                ) : null}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ),
            )
          )}
        </div>
      )}
    </div>
  );
}

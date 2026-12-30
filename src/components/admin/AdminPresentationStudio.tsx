"use client";

import { useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deleteAdminDocumentAction,
  saveAdminDocumentAction,
} from "@/lib/actions/admin-office";
import { exportPptxFile, slugifyFilename } from "@/lib/office-export";
import { cn } from "@/lib/utils";
import type { AdminAssetRow, AdminDocumentRow, Json } from "@/types/database";

interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  bulletsText: string;
  theme: "dark" | "green" | "light";
  imageUrl?: string;
}

interface AdminPresentationStudioProps {
  documents: AdminDocumentRow[];
  assets: AdminAssetRow[];
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const DEFAULT_DECK: SlideItem[] = [
  {
    id: "s1",
    title: "Pajkom — Pages Jaunes des Comores",
    subtitle: "Présentation Partenaires & Annonceurs · Édition 2027",
    bulletsText:
      "L'annuaire officiel des artisans, commerces et entreprises aux Comores\nCouverture complète : Ngazidja, Ndzuwani, Mwali, Maore et Diaspora\nPlateforme digitale pajkom.com + Édition Papier en librairies et à la Poste",
    theme: "dark",
    imageUrl: "/logo-pajkom.svg",
  },
  {
    id: "s2",
    title: "Nos offres de visibilité Pro",
    subtitle: "Des formats adaptés à chaque entreprise locale",
    bulletsText:
      "Fiche gratuite référencée dans l'annuaire en ligne\nPack Sponsor Pro : mise en avant en tête de catégorie + badge Vérifié\nBannières publicitaires directes Accueil & Catégories\nEncarts officiels dans l'Annuaire Papier 2027",
    theme: "green",
  },
  {
    id: "s3",
    title: "Contact & Prochaines étapes",
    subtitle: "Rejoignez les acteurs locaux sur Pajkom",
    bulletsText:
      "WhatsApp & Vocal : +269 773 00 00\nE-mail officiel : bonjour@pajkom.com\nSite web : https://pajkom.com",
    theme: "light",
  },
];

function parseSlides(raw: Json | null): SlideItem[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((item, idx) => {
      const obj = (item && typeof item === "object" ? item : {}) as Record<
        string,
        unknown
      >;
      return {
        id: String(obj.id ?? `slide-${idx + 1}`),
        title: String(obj.title ?? `Diapositive ${idx + 1}`),
        subtitle: String(obj.subtitle ?? ""),
        bulletsText: String(obj.bulletsText ?? ""),
        theme:
          obj.theme === "dark" || obj.theme === "green" || obj.theme === "light"
            ? obj.theme
            : "dark",
        imageUrl: typeof obj.imageUrl === "string" ? obj.imageUrl : undefined,
      };
    });
  }
  return DEFAULT_DECK.map((s) => ({ ...s }));
}

export function AdminPresentationStudio({
  documents,
  assets,
  onRefresh,
  onNotify,
}: AdminPresentationStudioProps) {
  const decks = documents.filter((d) => d.doc_type === "presentation");
  const imageAssets = assets.filter((a) => a.mime_type.startsWith("image/"));
  const initialDeck = decks[0];

  const [deckId, setDeckId] = useState<string | undefined>(initialDeck?.id);
  const [title, setTitle] = useState(
    initialDeck?.title ?? "Présentation Commerciale Pajkom",
  );
  const [slides, setSlides] = useState<SlideItem[]>(() =>
    parseSlides(initialDeck?.sheet_data ?? null),
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreenIdx, setFullscreenIdx] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentSlide = slides[activeIdx] ?? slides[0]!;

  function updateCurrentSlide(patch: Partial<SlideItem>) {
    setSlides((prev) =>
      prev.map((s, idx) => (idx === activeIdx ? { ...s, ...patch } : s)),
    );
  }

  function addSlide() {
    const next: SlideItem = {
      id: `s-${Date.now()}`,
      title: `Diapositive ${slides.length + 1}`,
      subtitle: "",
      bulletsText: "Point clé 1\nPoint clé 2",
      theme: "light",
    };
    setSlides((prev) => [...prev, next]);
    setActiveIdx(slides.length);
  }

  function deleteCurrentSlide() {
    if (slides.length <= 1) return;
    setSlides((prev) => prev.filter((_, i) => i !== activeIdx));
    setActiveIdx((prev) => Math.max(0, prev - 1));
  }

  function startBlankDeck() {
    setDeckId(undefined);
    setTitle(`Nouvelle présentation — ${new Date().toLocaleDateString("fr-FR")}`);
    setSlides([
      {
        id: `s-${Date.now()}`,
        title: "Titre de votre présentation",
        subtitle: "Sous-titre ou date",
        bulletsText: "Premier point clé\nDeuxième point clé",
        theme: "dark",
      },
    ]);
    setActiveIdx(0);
  }

  function handleSaveDeck() {
    startTransition(async () => {
      const res = await saveAdminDocumentAction({
        id: deckId,
        title,
        doc_type: "presentation",
        status: "draft",
        content: `Présentation PowerPoint (${slides.length} diapositives)`,
        sheet_data: slides as unknown as Json,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success && res.data) {
        setDeckId(res.data.id);
        onRefresh();
      }
    });
  }

  function handleExportPptx() {
    exportPptxFile(
      slugifyFilename(title, "pajkom-presentation"),
      slides.map((s) => ({
        title: s.title,
        subtitle: s.subtitle,
        bullets: s.bulletsText.split(/\r?\n/),
        theme: s.theme,
      })),
    );
    onNotify("success", "Présentation PowerPoint (.pptx) téléchargée !");
  }

  function handlePrintSlidesPdf() {
    const win = window.open("", "_blank", "width=960,height=720");
    if (!win) return;
    const htmlSlides = slides
      .map((s, idx) => {
        const bg =
          s.theme === "dark"
            ? "#232323"
            : s.theme === "green"
              ? "#006d31"
              : "#ebffe5";
        const fg = s.theme === "light" ? "#111111" : "#ffffff";
        const accent = s.theme === "dark" ? "#ffd100" : fg;
        const bullets = s.bulletsText
          .split(/\r?\n/)
          .filter((b) => b.trim())
          .map((b) => `<li>${b.replace(/</g, "&lt;")}</li>`)
          .join("");
        return `<section class="slide" style="background:${bg};color:${fg}">
          ${s.imageUrl ? `<img src="${s.imageUrl}" class="logo" alt="" />` : ""}
          <h1 style="color:${accent}">${s.title.replace(/</g, "&lt;")}</h1>
          ${s.subtitle ? `<p class="sub">${s.subtitle.replace(/</g, "&lt;")}</p>` : ""}
          <ul>${bullets}</ul>
          <span class="num">${idx + 1} / ${slides.length}</span>
        </section>`;
      })
      .join("");

    win.document.write(`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>${title}</title>
<style>
  @page { size: landscape; margin: 0; }
  body { margin: 0; font-family: system-ui, sans-serif; }
  .slide { width: 100vw; height: 100vh; box-sizing: border-box; padding: 56px; page-break-after: always; position: relative; display: flex; flex-direction: column; justify-content: center; }
  .logo { max-height: 54px; max-width: 180px; object-fit: contain; position: absolute; top: 32px; right: 48px; }
  h1 { font-size: 40px; margin: 0 0 12px; }
  .sub { font-size: 20px; opacity: 0.85; margin: 0 0 24px; }
  ul { font-size: 20px; line-height: 1.7; }
  .num { position: absolute; bottom: 24px; right: 48px; font-size: 14px; opacity: 0.7; }
</style></head><body>${htmlSlides}</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Studio PowerPoint &amp; Présentations
          </h1>
          <p className="text-sm text-surface-variant-text">
            Créez vos présentations commerciales et partenaires, présentez en
            plein écran et exportez en vrai `.pptx` ou PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startBlankDeck}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon name="slideshow" className="text-[17px]" />
            <span>Nouveau PowerPoint vierge</span>
          </button>
          <button
            type="button"
            onClick={() => setFullscreenIdx(activeIdx)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
          >
            <MaterialIcon name="play_arrow" className="text-[18px]" />
            <span>Diaporama</span>
          </button>
        </div>
      </div>

      {decks.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-surface-variant-text">
            Présentations sauvegardées :
          </span>
          {decks.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDeckId(d.id);
                setTitle(d.title);
                setSlides(parseSlides(d.sheet_data));
                setActiveIdx(0);
              }}
              className={cn(
                "inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 text-xs font-semibold",
                d.id === deckId
                  ? "bg-deep-charcoal text-sun-gold"
                  : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
              )}
            >
              <MaterialIcon name="slideshow" className="text-[15px]" />
              <span>{d.title}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Main Studio */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Slide thumbnails rail */}
        <aside className="flex flex-col gap-2.5 rounded-[24px] border border-outline-variant bg-white p-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#111111]">
              Diapositives ({slides.length})
            </span>
            <button
              type="button"
              onClick={addSlide}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-sun-gold px-3 text-[11px] font-bold text-charcoal-deep"
            >
              <MaterialIcon name="add" className="text-[15px]" />
              Slide
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "flex flex-col gap-1 rounded-2xl border p-3 text-left transition-all",
                  idx === activeIdx
                    ? "border-2 border-[#111111] bg-sun-gold-soft"
                    : "border-outline-variant bg-surface-canvas/50 hover:bg-surface-canvas",
                )}
              >
                <span className="text-[10px] font-bold text-muted-gray">
                  Slide {idx + 1}
                </span>
                <p className="line-clamp-1 text-xs font-semibold text-[#111111]">
                  {s.title || "Sans titre"}
                </p>
              </button>
            ))}
          </div>
        </aside>

        {/* Live 16:9 Canvas + Controls */}
        <section className="flex flex-col gap-4 rounded-[24px] border-2 border-[#111111] bg-white p-5 lg:col-span-9">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Nom de la présentation"
              className="min-h-10 flex-1 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-sm font-semibold"
            />
            <button
              type="button"
              onClick={handleExportPptx}
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-flag-red px-4 text-xs font-semibold text-white"
            >
              <MaterialIcon name="download" className="text-[16px]" />
              <span>PowerPoint (.pptx)</span>
            </button>
            <button
              type="button"
              onClick={handlePrintSlidesPdf}
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111]"
            >
              <MaterialIcon name="print" className="text-[16px]" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSaveDeck}
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
            >
              <MaterialIcon name="save" className="text-[16px]" />
              <span>Enregistrer</span>
            </button>
            {deckId ? (
              <button
                type="button"
                disabled={isPending}
                aria-label="Supprimer la présentation"
                onClick={() =>
                  startTransition(async () => {
                    const res = await deleteAdminDocumentAction(deckId);
                    onNotify(res.success ? "success" : "error", res.message);
                    if (res.success) {
                      startBlankDeck();
                      onRefresh();
                    }
                  })
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-flag-red text-flag-red hover:bg-flag-red hover:text-white"
              >
                <MaterialIcon name="delete" className="text-[17px]" />
              </button>
            ) : null}
          </div>

          {/* 16:9 Live Preview */}
          <div
            className={cn(
              "relative flex aspect-video w-full flex-col justify-center gap-3 overflow-hidden rounded-[22px] border border-[#111111]/20 p-6 sm:p-10",
              currentSlide.theme === "dark"
                ? "bg-deep-charcoal text-white"
                : currentSlide.theme === "green"
                  ? "bg-comoros-green text-white"
                  : "bg-surface-canvas text-[#111111]",
            )}
          >
            {currentSlide.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={currentSlide.imageUrl}
                alt=""
                className="absolute top-5 right-6 max-h-12 max-w-[140px] rounded-lg bg-white/90 p-1 object-contain"
              />
            ) : null}
            <h2
              className={cn(
                "max-w-[82%] text-xl font-bold leading-tight sm:text-3xl",
                currentSlide.theme === "dark" && "text-sun-gold",
              )}
            >
              {currentSlide.title}
            </h2>
            {currentSlide.subtitle ? (
              <p className="text-sm opacity-85 sm:text-base">
                {currentSlide.subtitle}
              </p>
            ) : null}
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs sm:text-sm">
              {currentSlide.bulletsText
                .split(/\r?\n/)
                .filter((b) => b.trim())
                .map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
            </ul>
            <span className="absolute right-6 bottom-4 text-xs opacity-65 tabular-nums">
              {activeIdx + 1} / {slides.length}
            </span>
          </div>

          {/* Slide Editor Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Titre de la diapositive
              </span>
              <input
                type="text"
                value={currentSlide.title}
                onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm font-semibold"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Sous-titre
              </span>
              <input
                type="text"
                value={currentSlide.subtitle}
                onChange={(e) =>
                  updateCurrentSlide({ subtitle: e.target.value })
                }
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[#111111]">
                Points clés (1 ligne = 1 puce)
              </span>
              <textarea
                rows={4}
                value={currentSlide.bulletsText}
                onChange={(e) =>
                  updateCurrentSlide({ bulletsText: e.target.value })
                }
                className="rounded-xl border border-outline-variant bg-surface-canvas p-3 text-sm"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#111111]">
                Thème :
              </span>
              {(
                [
                  { key: "dark", label: "Charbon & Or" },
                  { key: "green", label: "Vert Comores" },
                  { key: "light", label: "Clair Pajkom" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => updateCurrentSlide({ theme: t.key })}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    currentSlide.theme === t.key
                      ? "bg-deep-charcoal text-sun-gold"
                      : "border border-outline-variant bg-white text-[#111111]",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <select
                value={currentSlide.imageUrl ?? ""}
                onChange={(e) =>
                  updateCurrentSlide({
                    imageUrl: e.target.value || undefined,
                  })
                }
                className="min-h-9 rounded-full border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
              >
                <option value="">Sans logo / image</option>
                <option value="/logo-pajkom.svg">Logo Pajkom</option>
                {imageAssets.map((a) => (
                  <option key={a.id} value={a.public_url}>
                    Galerie : {a.name}
                  </option>
                ))}
              </select>

              {slides.length > 1 ? (
                <button
                  type="button"
                  onClick={deleteCurrentSlide}
                  className="rounded-full border border-flag-red px-3 py-1.5 text-xs font-semibold text-flag-red hover:bg-flag-red hover:text-white"
                >
                  Supprimer slide
                </button>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {/* Fullscreen Slideshow Overlay */}
      {fullscreenIdx !== null ? (
        <div className="fixed inset-0 z-60 flex flex-col bg-black p-6">
          <div className="mb-3 flex items-center justify-between text-white">
            <span className="text-sm font-semibold">
              {title} — Slide {fullscreenIdx + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setFullscreenIdx(null)}
              className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold hover:bg-white/25"
            >
              Fermer (Échap)
            </button>
          </div>
          {(() => {
            const s = slides[fullscreenIdx] ?? slides[0]!;
            return (
              <div
                className={cn(
                  "relative flex flex-1 flex-col justify-center gap-4 rounded-[28px] p-10 md:p-16",
                  s.theme === "dark"
                    ? "bg-deep-charcoal text-white"
                    : s.theme === "green"
                      ? "bg-comoros-green text-white"
                      : "bg-surface-canvas text-[#111111]",
                )}
              >
                {s.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={s.imageUrl}
                    alt=""
                    className="absolute top-8 right-10 max-h-16 rounded-xl bg-white/90 p-1.5 object-contain"
                  />
                ) : null}
                <h2
                  className={cn(
                    "text-3xl font-bold md:text-5xl",
                    s.theme === "dark" && "text-sun-gold",
                  )}
                >
                  {s.title}
                </h2>
                {s.subtitle ? (
                  <p className="text-lg opacity-85 md:text-2xl">{s.subtitle}</p>
                ) : null}
                <ul className="mt-4 list-disc space-y-2.5 pl-6 text-base md:text-xl">
                  {s.bulletsText
                    .split(/\r?\n/)
                    .filter((b) => b.trim())
                    .map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                </ul>
              </div>
            );
          })()}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={fullscreenIdx <= 0}
              onClick={() => setFullscreenIdx((i) => Math.max(0, (i ?? 0) - 1))}
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#111111] disabled:opacity-40"
            >
              Précédent
            </button>
            <button
              type="button"
              disabled={fullscreenIdx >= slides.length - 1}
              onClick={() =>
                setFullscreenIdx((i) =>
                  Math.min(slides.length - 1, (i ?? 0) + 1),
                )
              }
              className="rounded-full bg-sun-gold px-5 py-2 text-xs font-semibold text-charcoal-deep disabled:opacity-40"
            >
              Suivant
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

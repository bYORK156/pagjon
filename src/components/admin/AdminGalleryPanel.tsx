"use client";

import { useRef, useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deleteAdminAssetAction,
  uploadAdminAssetAction,
} from "@/lib/actions/admin-office";
import { cn } from "@/lib/utils";
import type { AdminAssetKind, AdminAssetRow } from "@/types/database";

interface AdminGalleryPanelProps {
  assets: AdminAssetRow[];
  onUseAssetInDocument: (url: string, name: string) => void;
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const KIND_META: Record<
  AdminAssetKind,
  { label: string; icon: string; badgeClass: string }
> = {
  logo: {
    label: "Logo",
    icon: "verified",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  photo: {
    label: "Photo",
    icon: "photo",
    badgeClass: "bg-comoros-green text-white",
  },
  template: {
    label: "Template / Brouillon",
    icon: "draft",
    badgeClass: "bg-sun-gold-soft text-charcoal-deep",
  },
  other: {
    label: "Fichier",
    icon: "attach_file",
    badgeClass: "bg-surface-canvas text-surface-variant-text",
  },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function AdminGalleryPanel({
  assets,
  onUseAssetInDocument,
  onRefresh,
  onNotify,
}: AdminGalleryPanelProps) {
  const [filterKind, setFilterKind] = useState<AdminAssetKind | "all">("all");
  const [search, setSearch] = useState("");
  const [uploadKind, setUploadKind] = useState<AdminAssetKind>("logo");
  const [customName, setCustomName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleAssets = assets.filter((a) => {
    if (filterKind !== "all" && a.asset_kind !== filterKind) return false;
    if (
      search.trim() &&
      !`${a.name} ${a.description ?? ""} ${a.tags ?? ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedFile) {
      onNotify("error", "Sélectionnez un fichier à charger.");
      return;
    }

    const formData = new FormData();
    formData.set("file", selectedFile);
    formData.set("asset_kind", uploadKind);
    formData.set("name", customName.trim());
    formData.set("description", description.trim());
    formData.set("tags", tags.trim());

    startTransition(async () => {
      const res = await uploadAdminAssetAction(formData);
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success) {
        setSelectedFile(null);
        setCustomName("");
        setDescription("");
        setTags("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        onRefresh();
      }
    });
  }

  async function handleCopyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      onNotify("success", "Lien du fichier copié dans le presse-papiers.");
    } catch {
      onNotify("error", "Copie impossible.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
          Galerie — Logos, Photos &amp; Templates Brouillons
        </h1>
        <p className="text-sm text-surface-variant-text">
          Centralisez vos logos officiels, visuels et brouillons (PNG, SVG, JPG,
          PDF, Word, Excel…) pour les réutiliser en 1 clic dans vos lettres de
          démarchage, présentations et l&apos;annuaire papier.
        </p>
      </div>

      {/* Upload Box */}
      <form
        onSubmit={handleUpload}
        className="grid grid-cols-1 gap-3.5 rounded-[24px] border-2 border-[#111111] bg-white p-5 md:grid-cols-12"
      >
        <div className="flex flex-col gap-1 md:col-span-3">
          <label htmlFor="asset-kind" className="text-xs font-semibold">
            Catégorie *
          </label>
          <select
            id="asset-kind"
            value={uploadKind}
            onChange={(e) => setUploadKind(e.target.value as AdminAssetKind)}
            className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
          >
            <option value="logo">Logo (en-tête / partenaire)</option>
            <option value="photo">Photo / Visuel</option>
            <option value="template">Template / Document brouillon</option>
            <option value="other">Autre fichier</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 md:col-span-4">
          <label htmlFor="asset-file" className="text-xs font-semibold">
            Fichier (max 10 Mo) *
          </label>
          <input
            ref={fileInputRef}
            id="asset-file"
            type="file"
            required
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.md,.txt,.csv"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3 py-2 text-xs"
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-5">
          <label htmlFor="asset-name" className="text-xs font-semibold">
            Nom d&apos;affichage (optionnel)
          </label>
          <input
            id="asset-name"
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ex : Logo Pajkom Officiel HD, Brouillon Lettre Mairie..."
            className="min-h-11 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-xs"
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-5">
          <label htmlFor="asset-desc" className="text-xs font-semibold">
            Usage / Notes (optionnel)
          </label>
          <input
            id="asset-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex : Pour lettres de démarchage Moroni"
            className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-xs"
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-4">
          <label htmlFor="asset-tags" className="text-xs font-semibold">
            Tags (optionnel)
          </label>
          <input
            id="asset-tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="logo, commercial, impression..."
            className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-xs"
          />
        </div>

        <div className="flex items-end md:col-span-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon name="cloud_upload" className="text-[18px]" />
            <span>{isPending ? "Envoi..." : "Charger dans la galerie"}</span>
          </button>
        </div>
      </form>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "all", label: `Tout (${assets.length})` },
              {
                key: "logo",
                label: `Logos (${assets.filter((a) => a.asset_kind === "logo").length})`,
              },
              {
                key: "photo",
                label: `Photos (${assets.filter((a) => a.asset_kind === "photo").length})`,
              },
              {
                key: "template",
                label: `Templates & Brouillons (${assets.filter((a) => a.asset_kind === "template").length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilterKind(f.key)}
              className={cn(
                "min-h-9 rounded-full px-4 text-xs font-semibold tabular-nums",
                filterKind === f.key
                  ? "bg-deep-charcoal text-sun-gold"
                  : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-white px-3.5">
          <MaterialIcon
            name="search"
            className="text-[17px] text-surface-variant-text"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par nom ou tag..."
            className="min-h-9 w-48 border-0 bg-transparent text-xs focus:ring-0"
          />
        </div>
      </div>

      {/* Assets Grid */}
      {visibleAssets.length === 0 ? (
        <div className="rounded-[24px] border border-outline-variant bg-white p-10 text-center text-sm text-surface-variant-text">
          Votre galerie est vide dans cette catégorie. Chargez votre premier
          logo, photo ou document brouillon ci-dessus !
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleAssets.map((asset) => {
            const isImage = asset.mime_type.startsWith("image/");
            const meta = KIND_META[asset.asset_kind];
            return (
              <article
                key={asset.id}
                className="flex flex-col justify-between gap-3 overflow-hidden rounded-[22px] border border-outline-variant bg-white p-3.5"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas p-2">
                    {isImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={asset.public_url}
                        alt={asset.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-surface-variant-text">
                        <MaterialIcon
                          name="description"
                          className="text-[40px]"
                        />
                        <span className="text-[11px] font-bold uppercase">
                          {asset.storage_path.split(".").pop()}
                        </span>
                      </div>
                    )}
                    <span
                      className={cn(
                        "absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        meta.badgeClass,
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div>
                    <p className="truncate text-xs font-semibold text-[#111111]">
                      {asset.name}
                    </p>
                    {asset.description ? (
                      <p className="line-clamp-2 text-[11px] text-surface-variant-text">
                        {asset.description}
                      </p>
                    ) : null}
                    <p className="mt-1 text-[10px] text-muted-gray tabular-nums">
                      {formatFileSize(asset.file_size_bytes)} ·{" "}
                      {new Date(asset.created_at).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant pt-2.5">
                  {isImage ? (
                    <button
                      type="button"
                      onClick={() =>
                        onUseAssetInDocument(asset.public_url, asset.name)
                      }
                      className="flex-1 rounded-full bg-sun-gold px-2.5 py-1.5 text-[11px] font-bold text-charcoal-deep"
                    >
                      Utiliser dans lettre
                    </button>
                  ) : (
                    <a
                      href={asset.public_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 rounded-full bg-deep-charcoal px-2.5 py-1.5 text-center text-[11px] font-bold text-sun-gold"
                    >
                      Ouvrir / Télécharger
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(asset.public_url)}
                    title="Copier le lien"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant bg-white text-[#111111] hover:bg-surface-canvas"
                  >
                    <MaterialIcon name="link" className="text-[15px]" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    aria-label="Supprimer de la galerie"
                    onClick={() =>
                      startTransition(async () => {
                        const res = await deleteAdminAssetAction(asset.id);
                        onNotify(
                          res.success ? "success" : "error",
                          res.message,
                        );
                        if (res.success) onRefresh();
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-flag-red text-flag-red hover:bg-flag-red hover:text-white"
                  >
                    <MaterialIcon name="delete" className="text-[15px]" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const MAX_PHOTOS = 3;

interface CompressedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  sizeKb: number;
}

interface ImageUploaderProps {
  onChange: (files: File[]) => void;
}

export function ImageUploader({ onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [photos, setPhotos] = useState<CompressedPhoto[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFilesSelected(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) return;

    setError(null);
    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setError(`Maximum ${MAX_PHOTOS} photos autorisées.`);
      return;
    }

    const toProcess = selected.slice(0, remainingSlots);
    setIsCompressing(true);

    try {
      const nextPhotos = [...photos];

      for (const rawFile of toProcess) {
        if (!rawFile.type.startsWith("image/")) continue;

        const compressed = await imageCompression(rawFile, {
          maxSizeMB: 0.14,
          maxWidthOrHeight: 1000,
          initialQuality: 0.78,
          useWebWorker: true,
          fileType: "image/webp",
        });

        const webpFile = new File(
          [compressed],
          `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`,
          { type: "image/webp" },
        );

        nextPhotos.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: webpFile,
          previewUrl: URL.createObjectURL(webpFile),
          sizeKb: Math.max(1, Math.round(webpFile.size / 1024)),
        });
      }

      setPhotos(nextPhotos);
      onChange(nextPhotos.map((p) => p.file));
    } catch {
      setError("Impossible de compresser cette photo. Essayez une autre image.");
    } finally {
      setIsCompressing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleRemove(id: string) {
    const removed = photos.find((p) => p.id === id);
    if (removed) URL.revokeObjectURL(removed.previewUrl);
    const next = photos.filter((p) => p.id !== id);
    setPhotos(next);
    onChange(next.map((p) => p.file));
  }

  return (
    <div className="flex flex-col gap-3 rounded-[28px] border-2 border-[#111111] bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.08)] md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-canvas text-[#111111]">
            <MaterialIcon name="add_a_photo" className="text-[22px]" />
          </span>
          <div>
            <p className="text-base font-medium text-[#111111] tabular-nums">
              Photos ({photos.length}/{MAX_PHOTOS})
            </p>
            <span className="inline-flex rounded-full bg-sun-gold-soft px-2.5 py-0.5 text-xs font-semibold text-charcoal-deep tabular-nums">
              Photo compressée WebP (&lt; 150 Ko)
            </span>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFilesSelected}
          className="sr-only"
        />

        <button
          type="button"
          disabled={isCompressing || photos.length >= MAX_PHOTOS}
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-canvas px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-sun-gold-soft disabled:opacity-50"
        >
          {isCompressing ? (
            <>
              <MaterialIcon
                name="progress_activity"
                className="animate-spin text-[18px]"
              />
              <span>Compression...</span>
            </>
          ) : (
            <span>Choisir</span>
          )}
        </button>
      </div>

      {photos.length > 0 ? (
        <div className="grid grid-cols-3 gap-2.5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative overflow-hidden rounded-2xl border border-outline-variant bg-surface-canvas"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.previewUrl}
                alt="Aperçu compressé"
                loading="lazy"
                decoding="async"
                className="h-24 w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded-full bg-deep-charcoal/85 px-2 py-0.5 text-[10px] font-medium text-white tabular-nums">
                {photo.sizeKb} Ko
              </span>
              <button
                type="button"
                onClick={() => handleRemove(photo.id)}
                aria-label="Retirer cette photo"
                className="absolute top-1 right-1 inline-flex h-12 w-12 items-center justify-center rounded-full bg-deep-charcoal/90 text-white hover:bg-flag-red"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="text-sm font-medium text-flag-red">{error}</p>
      ) : null}
    </div>
  );
}

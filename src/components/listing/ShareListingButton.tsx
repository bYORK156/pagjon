"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareListingButtonProps {
  title: string;
  text: string;
  url: string;
  label?: string;
}

export function ShareListingButton({
  title,
  text,
  url,
  label = "Partager",
}: ShareListingButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled or share failed — fall back to clipboard only if not AbortError
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // Silent fallback
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors duration-150 hover:bg-soft-lime md:px-5"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
          <span>Lien copié !</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

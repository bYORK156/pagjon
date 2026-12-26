"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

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
        // User cancelled or share failed — fall back to clipboard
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
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-4 text-sm font-medium text-[#111111] transition-colors duration-150 hover:bg-sun-gold-soft md:px-5"
    >
      {copied ? (
        <>
          <MaterialIcon name="check" className="text-[18px] text-whatsapp" />
          <span>Lien copié !</span>
        </>
      ) : (
        <>
          <MaterialIcon name="share" className="text-[18px]" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

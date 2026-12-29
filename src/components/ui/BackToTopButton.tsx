"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const evaluateVisibility = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const viewportHeight = window.innerHeight;
      const scrollHeight = doc.scrollHeight;
      const maxScroll = scrollHeight - viewportHeight;

      if (maxScroll < 320) {
        setVisible(false);
        return;
      }

      const distanceFromBottom = maxScroll - scrollTop;
      const nearFooter = distanceFromBottom <= 520;
      const pastMidway = scrollTop >= maxScroll * 0.55 && scrollTop >= 400;

      setVisible(nearFooter || pastMidway);
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(evaluateVisibility);
    };

    evaluateVisibility();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const handleScrollTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Revenir en haut de la page"
      title="Haut de page"
      className="fixed right-4 bottom-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full border border-sun-gold/30 bg-deep-charcoal text-sun-gold shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 md:right-6 md:bottom-6"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

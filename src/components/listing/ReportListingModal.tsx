"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { submitReportAction } from "@/lib/actions/reports";
import type { ReportReason } from "@/types/database";

const REPORT_REASONS: ReadonlyArray<{ value: ReportReason; label: string }> = [
  { value: "faux_numero", label: "Faux numéro" },
  { value: "arnaque", label: "Arnaque" },
  { value: "deja_vendu", label: "Déjà vendu / indisponible" },
  { value: "contenu_inapproprie", label: "Contenu inapproprié" },
  { value: "autre", label: "Autre problème" },
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ReportListingModalProps {
  listingId: string;
}

export function ReportListingModal({ listingId }: ReportListingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("faux_numero");
  const [details, setDetails] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  function handleOpen() {
    setFeedback(null);
    setIsOpen(true);
  }

  function handleClose() {
    if (isPending) return;
    setIsOpen(false);
  }

  // Keyboard accessibility: initial focus, Escape to close, Tab focus trap, restore trigger focus on close
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!isPending) {
          event.preventDefault();
          setIsOpen(false);
        }
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      if (event.shiftKey) {
        if (
          document.activeElement === first ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isPending]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await submitReportAction({
        listingId,
        reason,
        details,
      });

      if (result.success) {
        setFeedback({ type: "success", text: result.message });
        setDetails("");
      } else {
        setFeedback({ type: "error", text: result.message });
      }
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium text-surface-variant-text underline transition-colors duration-150 hover:text-[#111111]"
      >
        <MaterialIcon name="flag" className="text-[18px]" />
        <span>Signaler un problème</span>
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-deep-charcoal/60 p-3 md:items-center md:p-6"
          onClick={handleClose}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
            className="flex w-full max-w-md flex-col gap-4 rounded-[28px] border border-outline-variant bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="report-dialog-title"
                className="text-xl font-semibold tracking-[-0.01em] text-[#111111]"
              >
                Signaler un problème
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Fermer la fenêtre de signalement"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-canvas text-[#111111] transition-colors hover:bg-surface-variant"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            {feedback?.type === "success" ? (
              <div className="flex flex-col gap-4">
                <p
                  role="status"
                  className="rounded-2xl bg-sun-gold-soft p-4 text-base font-medium text-charcoal-deep"
                >
                  {feedback.text}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-12 w-full rounded-full bg-deep-charcoal text-base font-semibold text-white"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <fieldset className="flex flex-col gap-2">
                  <legend className="sr-only">Motif du signalement</legend>
                  {REPORT_REASONS.map((option) => (
                    <label
                      key={option.value}
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-surface-canvas px-4 transition-colors hover:bg-surface-variant"
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={option.value}
                        checked={reason === option.value}
                        onChange={() => setReason(option.value)}
                        className="h-4 w-4 accent-deep-charcoal"
                      />
                      <span className="text-base font-medium text-[#111111]">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </fieldset>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="report-details"
                    className="text-sm font-medium text-[#111111]"
                  >
                    Précision utile (facultatif)
                  </label>
                  <textarea
                    id="report-details"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    maxLength={500}
                    rows={2}
                    placeholder="Expliquez brièvement le problème constaté..."
                    className="w-full rounded-2xl border border-outline-variant bg-surface-canvas/70 px-4 py-3 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
                  />
                </div>

                {feedback?.type === "error" ? (
                  <p role="alert" className="text-sm font-medium text-flag-red">
                    {feedback.text}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-deep-charcoal text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {isPending ? "Envoi en cours..." : "Envoyer le signalement"}
                </button>

                <p className="text-center text-xs text-surface-variant-text">
                  Votre signalement est traité uniquement pour la modération de
                  Pajkom.{" "}
                  <Link
                    href="/confidentialite"
                    className="font-semibold text-[#111111] underline"
                  >
                    Politique de confidentialité
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

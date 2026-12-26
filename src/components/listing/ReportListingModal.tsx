"use client";

import { useState, useTransition } from "react";
import { Flag, X } from "lucide-react";
import { submitReportAction } from "@/lib/actions/reports";
import type { ReportReason } from "@/types/database";

const REPORT_REASONS: ReadonlyArray<{ value: ReportReason; label: string }> = [
  { value: "faux_numero", label: "Faux numéro" },
  { value: "arnaque", label: "Arnaque" },
  { value: "deja_vendu", label: "Déjà vendu / indisponible" },
  { value: "contenu_inapproprie", label: "Contenu inapproprié" },
  { value: "autre", label: "Autre problème" },
];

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

  function handleOpen() {
    setFeedback(null);
    setIsOpen(true);
  }

  function handleClose() {
    if (isPending) return;
    setIsOpen(false);
  }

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
        type="button"
        onClick={handleOpen}
        className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium text-surface-variant-text underline transition-colors duration-150 hover:text-[#111111]"
      >
        <Flag className="h-4 w-4" aria-hidden="true" />
        <span>Signaler cette annonce</span>
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-deep-charcoal/60 p-3 md:items-center md:p-6"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
            className="flex w-full max-w-md flex-col gap-4 rounded-[28px] bg-white p-6"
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
                type="button"
                onClick={handleClose}
                aria-label="Fermer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ice-blue text-[#111111] transition-colors hover:bg-sky-wash"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {feedback?.type === "success" ? (
              <div className="flex flex-col gap-4">
                <p className="rounded-2xl bg-soft-lime p-4 text-base font-medium text-charcoal-deep">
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
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-ice-blue px-4 transition-colors hover:bg-sky-wash"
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

                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="Précision utile (facultatif)..."
                  className="w-full rounded-2xl border border-outline-variant bg-ice-blue/60 px-4 py-3 text-base text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white focus:outline-none"
                />

                {feedback?.type === "error" ? (
                  <p className="text-sm font-medium text-error-red">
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
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

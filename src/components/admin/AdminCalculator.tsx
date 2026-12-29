"use client";

import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";

interface AdminCalculatorProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_EUR_TO_KMF = 491.97;

function safeEvaluate(expr: string): number | null {
  const cleaned = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".");
  if (!/^[0-9+\-*/().\s%]+$/.test(cleaned)) return null;
  const normalized = cleaned.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
  try {
    const fn = new Function(`"use strict"; return (${normalized});`);
    const result = fn();
    if (typeof result !== "number" || !Number.isFinite(result)) return null;
    return Math.round(result * 10000) / 10000;
  } catch {
    return null;
  }
}

export function AdminCalculator({ open, onClose }: AdminCalculatorProps) {
  const [mode, setMode] = useState<"calc" | "convert" | "pricing">("calc");
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [history, setHistory] = useState<Array<{ expr: string; res: string }>>(
    [],
  );

  // KMF <-> EUR converter
  const [rate, setRate] = useState(String(DEFAULT_EUR_TO_KMF));
  const [kmfInput, setKmfInput] = useState("25000");
  const [eurInput, setEurInput] = useState(
    (25000 / DEFAULT_EUR_TO_KMF).toFixed(2),
  );

  // Business Pack Margin / Quote Calculator
  const [packUnitKmf, setPackUnitKmf] = useState("15000");
  const [packQty, setPackQty] = useState("3");
  const [packDiscountPct, setPackDiscountPct] = useState("10");

  useEffect(() => {
    if (!open || mode !== "calc") return;

    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (/^[0-9.+\-*/()%]$/.test(e.key)) {
        e.preventDefault();
        setExpression((prev) => prev + e.key);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        setExpression((prev) => {
          const val = safeEvaluate(prev);
          if (val !== null) {
            const formatted = String(val);
            setDisplay(formatted);
            setHistory((h) => [{ expr: prev, res: formatted }, ...h].slice(0, 8));
            return formatted;
          }
          return prev;
        });
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setExpression((prev) => prev.slice(0, -1));
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        setExpression("");
        setDisplay("0");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, mode, onClose]);

  if (!open) return null;

  const parsedRate = Number(rate.replace(",", ".")) || DEFAULT_EUR_TO_KMF;

  function appendToken(token: string) {
    if (token === "C") {
      setExpression("");
      setDisplay("0");
      return;
    }
    if (token === "⌫") {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (token === "=") {
      if (!expression) return;
      const val = safeEvaluate(expression);
      if (val !== null) {
        const formatted = String(val);
        setDisplay(formatted);
        setHistory((h) =>
          [{ expr: expression, res: formatted }, ...h].slice(0, 8),
        );
        setExpression(formatted);
      } else {
        setDisplay("Erreur");
      }
      return;
    }
    setExpression((prev) => prev + token);
  }

  function handleKmfChange(val: string) {
    setKmfInput(val);
    const num = Number(val.replace(",", "."));
    if (Number.isFinite(num) && parsedRate > 0) {
      setEurInput((num / parsedRate).toFixed(2));
    }
  }

  function handleEurChange(val: string) {
    setEurInput(val);
    const num = Number(val.replace(",", "."));
    if (Number.isFinite(num) && parsedRate > 0) {
      setKmfInput(String(Math.round(num * parsedRate)));
    }
  }

  const unitPrice = Number(packUnitKmf) || 0;
  const qty = Math.max(0, Number(packQty) || 0);
  const disc = Math.min(100, Math.max(0, Number(packDiscountPct) || 0));
  const grossKmf = unitPrice * qty;
  const discountKmf = Math.round((grossKmf * disc) / 100);
  const netKmf = grossKmf - discountKmf;
  const netEur = parsedRate > 0 ? netKmf / parsedRate : 0;

  const keys = [
    "C",
    "⌫",
    "%",
    "÷",
    "7",
    "8",
    "9",
    "×",
    "4",
    "5",
    "6",
    "-",
    "1",
    "2",
    "3",
    "+",
    "0",
    "00",
    ".",
    "=",
  ];

  return (
    <div
      role="dialog"
      aria-label="Calculatrice et convertisseur KMF / EUR"
      className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 rounded-[28px] border-2 border-[#111111] bg-white p-4 shadow-[0_20px_50px_rgba(17,17,17,0.22)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-deep-charcoal text-sun-gold">
            <MaterialIcon name="calculate" className="text-[20px]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Calculatrice Pajkom
            </p>
            <p className="text-[11px] text-surface-variant-text">
              Calculs, KMF ↔ EUR &amp; Devis
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la calculatrice"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft"
        >
          <MaterialIcon name="close" className="text-[18px]" />
        </button>
      </div>

      {/* Mode switcher */}
      <div className="grid grid-cols-3 gap-1 rounded-full bg-deep-charcoal p-1 text-xs font-semibold">
        {(
          [
            { key: "calc", label: "Calcul" },
            { key: "convert", label: "KMF ↔ €" },
            { key: "pricing", label: "Devis Pub" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMode(item.key)}
            className={cn(
              "min-h-8 rounded-full transition-colors",
              mode === item.key
                ? "bg-sun-gold text-charcoal-deep"
                : "text-white hover:text-sun-gold",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === "calc" ? (
        <>
          <div className="rounded-2xl bg-deep-charcoal p-3.5 text-right text-white">
            <p className="min-h-5 truncate font-mono text-xs text-dark-surface-variant-text">
              {expression || "0"}
            </p>
            <p className="mt-1 truncate font-mono text-2xl font-semibold text-sun-gold tabular-nums">
              {display}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {keys.map((key) => {
              const isEquals = key === "=";
              const isOp = ["÷", "×", "-", "+", "%"].includes(key);
              const isClear = key === "C" || key === "⌫";
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => appendToken(key)}
                  className={cn(
                    "min-h-11 rounded-2xl text-sm font-semibold tabular-nums transition-transform active:scale-95",
                    isEquals
                      ? "bg-sun-gold text-charcoal-deep"
                      : isOp
                        ? "bg-deep-charcoal text-sun-gold"
                        : isClear
                          ? "bg-flag-red/10 text-flag-red"
                          : "border border-outline-variant bg-surface-canvas text-[#111111] hover:bg-sun-gold-soft",
                  )}
                >
                  {key}
                </button>
              );
            })}
          </div>

          {history.length > 0 ? (
            <div className="max-h-24 overflow-y-auto rounded-2xl border border-outline-variant bg-surface-canvas p-2.5 text-xs">
              <p className="mb-1 text-[11px] font-semibold text-surface-variant-text">
                Historique récent
              </p>
              <ul className="flex flex-col gap-1 font-mono tabular-nums">
                {history.map((item, idx) => (
                  <li
                    key={`${item.expr}-${idx}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate text-muted-gray">{item.expr}</span>
                    <button
                      type="button"
                      onClick={() => setExpression(item.res)}
                      className="font-semibold text-[#111111] hover:underline"
                    >
                      = {item.res}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}

      {mode === "convert" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-surface-canvas px-3 py-2 text-xs">
            <span className="font-medium text-surface-variant-text">
              Taux (1 € = KMF)
            </span>
            <input
              type="text"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-24 rounded-xl border border-outline-variant bg-white px-2.5 py-1 text-right font-mono font-semibold text-[#111111]"
            />
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">
              Francs Comoriens (KMF)
            </span>
            <input
              type="number"
              value={kmfInput}
              onChange={(e) => handleKmfChange(e.target.value)}
              className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-3.5 font-mono text-base font-semibold text-[#111111]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">
              Euros (EUR €)
            </span>
            <input
              type="number"
              step="0.01"
              value={eurInput}
              onChange={(e) => handleEurChange(e.target.value)}
              className="min-h-11 rounded-2xl border border-outline-variant bg-surface-canvas px-3.5 font-mono text-base font-semibold text-[#111111]"
            />
          </label>

          <div className="grid grid-cols-3 gap-1.5">
            {[10000, 25000, 50000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleKmfChange(String(preset))}
                className="min-h-9 rounded-full border border-outline-variant bg-surface-canvas text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
              >
                {(preset / 1000).toFixed(0)}k KMF
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {mode === "pricing" ? (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Tarif unitaire (KMF)
              </span>
              <input
                type="number"
                value={packUnitKmf}
                onChange={(e) => setPackUnitKmf(e.target.value)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm font-semibold"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#111111]">
                Mois / Quantité
              </span>
              <input
                type="number"
                value={packQty}
                onChange={(e) => setPackQty(e.target.value)}
                className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm font-semibold"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">
              Remise commerciale (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={packDiscountPct}
              onChange={(e) => setPackDiscountPct(e.target.value)}
              className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 font-mono text-sm font-semibold"
            />
          </label>

          <div className="flex flex-col gap-1.5 rounded-2xl bg-deep-charcoal p-3.5 text-white tabular-nums">
            <div className="flex justify-between text-xs text-dark-surface-variant-text">
              <span>Brut</span>
              <span>{grossKmf.toLocaleString("fr-FR")} KMF</span>
            </div>
            <div className="flex justify-between text-xs text-sun-gold-soft">
              <span>Remise ({disc}%)</span>
              <span>-{discountKmf.toLocaleString("fr-FR")} KMF</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t border-white/15 pt-2">
              <span className="text-xs font-semibold">Net à facturer</span>
              <div className="text-right">
                <p className="font-mono text-lg font-bold text-sun-gold">
                  {netKmf.toLocaleString("fr-FR")} KMF
                </p>
                <p className="font-mono text-xs text-dark-surface-variant-text">
                  ≈ {netEur.toFixed(2)} €
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

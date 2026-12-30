"use client";

import { useMemo, useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  deleteAdminDocumentAction,
  saveAdminDocumentAction,
} from "@/lib/actions/admin-office";
import {
  exportCsvFile,
  exportXlsxFile,
  slugifyFilename,
} from "@/lib/office-export";
import { cn, isActivelyFeatured } from "@/lib/utils";
import type { AdminDocumentRow, Json } from "@/types/database";
import type { AdminListingItem } from "./types";

interface AdminSpreadsheetProps {
  documents: AdminDocumentRow[];
  listings: AdminListingItem[];
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

type SheetGrid = string[][];

function createBlankSheet(rows = 12, cols = 8): SheetGrid {
  return Array.from({ length: rows }, () => Array(cols).fill(""));
}

const DEFAULT_BUSINESS_SHEET: SheetGrid = [
  ["Poste / Source", "Quantité", "Tarif KMF", "Total KMF", "Équiv. EUR"],
  ["Packs Sponsor Pro 30j", "5", "15000", "=B2*C2", "=D2/492"],
  ["Bannières Accueil", "1", "50000", "=B3*C3", "=D3/492"],
  ["Bannières Catégories", "2", "30000", "=B4*C4", "=D4/492"],
  ["Fiches Vérifiées Plus", "4", "10000", "=B5*C5", "=D5/492"],
  ["Annuaire Papier (préco)", "10", "5000", "=B6*C6", "=D6/492"],
  ["TOTAL RECETTES", "=SUM(B2:B6)", "", "=SUM(D2:D6)", "=SUM(E2:E6)"],
];

function colIndexToLetter(col: number): string {
  let n = col;
  let result = "";
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

function letterToColIndex(letters: string): number {
  let result = 0;
  for (let i = 0; i < letters.length; i++) {
    result = result * 26 + (letters.charCodeAt(i) - 64);
  }
  return result - 1;
}

function parseCellRef(ref: string): { r: number; c: number } | null {
  const m = ref.toUpperCase().match(/^([A-Z]+)(\d+)$/);
  if (!m || !m[1] || !m[2]) return null;
  return { r: Number(m[2]) - 1, c: letterToColIndex(m[1]) };
}

function evaluateGridCell(
  grid: SheetGrid,
  r: number,
  c: number,
  visited = new Set<string>(),
): string {
  const raw = grid[r]?.[c] ?? "";
  if (!raw.startsWith("=")) return raw;

  const key = `${r}:${c}`;
  if (visited.has(key)) return "#CYCLE";
  visited.add(key);

  const getNum = (rr: number, cc: number): number => {
    const val = evaluateGridCell(grid, rr, cc, new Set(visited));
    const num = Number(val.replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(num) ? num : 0;
  };

  let expr = raw.slice(1).trim();

  expr = expr.replace(
    /\b(SUM|AVG|AVERAGE|MIN|MAX|COUNT)\(([A-Z]+\d+):([A-Z]+\d+)\)/gi,
    (_full, fnName: string, startRef: string, endRef: string) => {
      const start = parseCellRef(startRef);
      const end = parseCellRef(endRef);
      if (!start || !end) return "0";
      const vals: number[] = [];
      for (
        let rr = Math.min(start.r, end.r);
        rr <= Math.max(start.r, end.r);
        rr++
      ) {
        for (
          let cc = Math.min(start.c, end.c);
          cc <= Math.max(start.c, end.c);
          cc++
        ) {
          const cellText = evaluateGridCell(grid, rr, cc, new Set(visited));
          const num = Number(cellText.replace(/\s/g, "").replace(",", "."));
          if (cellText.trim() !== "" && Number.isFinite(num)) {
            vals.push(num);
          }
        }
      }
      if (vals.length === 0) return "0";
      const upper = fnName.toUpperCase();
      if (upper === "SUM") return String(vals.reduce((a, b) => a + b, 0));
      if (upper === "AVG" || upper === "AVERAGE")
        return String(vals.reduce((a, b) => a + b, 0) / vals.length);
      if (upper === "MIN") return String(Math.min(...vals));
      if (upper === "MAX") return String(Math.max(...vals));
      if (upper === "COUNT") return String(vals.length);
      return "0";
    },
  );

  expr = expr.replace(/\b([A-Z]+\d+)\b/g, (ref) => {
    const pos = parseCellRef(ref);
    if (!pos) return "0";
    return String(getNum(pos.r, pos.c));
  });

  if (!/^[0-9+\-*/().\s]+$/.test(expr)) return "#ERR";

  try {
    const fn = new Function(`"use strict"; return (${expr});`);
    const result = fn();
    if (typeof result !== "number" || !Number.isFinite(result)) return "#ERR";
    const rounded = Math.round(result * 100) / 100;
    return String(rounded);
  } catch {
    return "#ERR";
  }
}

function parseSavedGrid(raw: Json | null): SheetGrid {
  if (
    Array.isArray(raw) &&
    raw.length > 0 &&
    raw.every((row) => Array.isArray(row))
  ) {
    return raw.map((row) =>
      (row as Json[]).map((cell) => (cell == null ? "" : String(cell))),
    );
  }
  return DEFAULT_BUSINESS_SHEET.map((row) => [...row]);
}

export function AdminSpreadsheet({
  documents,
  listings,
  onRefresh,
  onNotify,
}: AdminSpreadsheetProps) {
  const spreadsheets = documents.filter((d) => d.doc_type === "spreadsheet");
  const initialSheet = spreadsheets[0];

  const [sheetId, setSheetId] = useState<string | undefined>(initialSheet?.id);
  const [title, setTitle] = useState(
    initialSheet?.title ?? "Budget & Revenus Pajkom",
  );
  const [grid, setGrid] = useState<SheetGrid>(() =>
    parseSavedGrid(initialSheet?.sheet_data ?? null),
  );
  const [activeCell, setActiveCell] = useState<{ r: number; c: number }>({
    r: 0,
    c: 0,
  });
  const [isPending, startTransition] = useTransition();

  const evaluatedGrid = useMemo(
    () =>
      grid.map((row, r) => row.map((_, c) => evaluateGridCell(grid, r, c))),
    [grid],
  );

  const colCount = Math.max(1, ...grid.map((r) => r.length));
  const activeRawValue = grid[activeCell.r]?.[activeCell.c] ?? "";
  const activeEvalValue = evaluatedGrid[activeCell.r]?.[activeCell.c] ?? "";
  const activeRefLabel = `${colIndexToLetter(activeCell.c)}${activeCell.r + 1}`;

  function updateCell(r: number, c: number, value: string) {
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row,
      ),
    );
  }

  function addRow() {
    setGrid((prev) => [...prev, Array(colCount).fill("")]);
  }

  function addColumn() {
    setGrid((prev) => prev.map((row) => [...row, ""]));
  }

  function removeLastRow() {
    if (grid.length <= 2) return;
    setGrid((prev) => prev.slice(0, -1));
  }

  function removeLastColumn() {
    if (colCount <= 2) return;
    setGrid((prev) => prev.map((row) => row.slice(0, -1)));
  }

  function createEmptyExcel() {
    setSheetId(undefined);
    setTitle(`Nouveau fichier Excel — ${new Date().toLocaleDateString("fr-FR")}`);
    setGrid(createBlankSheet(12, 8));
    setActiveCell({ r: 0, c: 0 });
    onNotify("success", "Feuille Excel vierge (12×8) prête à remplir !");
  }

  function loadLivePajkomData() {
    const header = [
      "Fiche",
      "Type",
      "Île",
      "Modèle",
      "Vues",
      "Clics",
      "CTR %",
    ];
    const dataRows = listings.slice(0, 30).map((l, idx) => {
      const rowNum = idx + 2;
      return [
        l.title,
        l.listing_type,
        l.islandShort,
        isActivelyFeatured(l) ? "Payant" : "Gratuit",
        String(l.views_count),
        String(l.contact_clicks_count),
        l.views_count > 0 ? `=(F${rowNum}/E${rowNum})*100` : "0",
      ];
    });
    const lastRow = dataRows.length + 1;
    const totalRow = [
      "TOTAL / MOYENNE",
      `=COUNT(E2:E${lastRow})`,
      "",
      "",
      `=SUM(E2:E${lastRow})`,
      `=SUM(F2:F${lastRow})`,
      `=AVG(G2:G${lastRow})`,
    ];
    setSheetId(undefined);
    setTitle(
      `Extraction Live Pajkom — ${new Date().toLocaleDateString("fr-FR")}`,
    );
    setGrid([header, ...dataRows, totalRow]);
    setActiveCell({ r: 0, c: 0 });
    onNotify(
      "success",
      `${dataRows.length} fiches réelles importées avec formules automatiques !`,
    );
  }

  function handleSaveSheet() {
    startTransition(async () => {
      const res = await saveAdminDocumentAction({
        id: sheetId,
        title,
        doc_type: "spreadsheet",
        status: "draft",
        content: `Feuille Excel (${grid.length} lignes × ${colCount} colonnes)`,
        sheet_data: grid as unknown as Json,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success && res.data) {
        setSheetId(res.data.id);
        onRefresh();
      }
    });
  }

  function handleExportXlsx() {
    exportXlsxFile(slugifyFilename(title, "pajkom-tableau"), title, evaluatedGrid);
    onNotify("success", "Fichier Excel (.xlsx) téléchargé !");
  }

  function handleExportCsv() {
    exportCsvFile(slugifyFilename(title, "pajkom-tableau"), evaluatedGrid);
  }

  function handleImportCsv(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "").trim();
      if (!text) return;
      const sep = text.includes(";") ? ";" : ",";
      const parsed = text
        .split(/\r?\n/)
        .slice(0, 80)
        .map((line) =>
          line
            .split(sep)
            .map((cell) => cell.replace(/^"|"$/g, "").replace(/""/g, '"')),
        );
      const maxCols = Math.max(1, ...parsed.map((r) => r.length));
      const normalized = parsed.map((row) =>
        Array.from({ length: maxCols }, (_, i) => row[i] ?? ""),
      );
      setSheetId(undefined);
      setTitle(file.name.replace(/\.csv$/i, ""));
      setGrid(normalized);
      onNotify("success", `Fichier CSV « ${file.name} » chargé.`);
    };
    reader.readAsText(file, "utf-8");
    event.target.value = "";
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Tableur Excel &amp; Feuilles de Calcul
          </h1>
          <p className="text-sm text-surface-variant-text">
            Créez une feuille Excel vierge libre, utilisez des formules
            (`=SUM`, `=AVG`, `=B2*C2`), ou exportez directement en `.xlsx` et `.csv`.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={createEmptyExcel}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon name="note_add" className="text-[17px]" />
            <span>Nouveau Excel vierge</span>
          </button>

          <button
            type="button"
            onClick={loadLivePajkomData}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-xs font-semibold text-sun-gold"
          >
            <MaterialIcon name="database" className="text-[17px]" />
            <span>Importer données Pajkom</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSheetId(undefined);
              setTitle("Modèle Budget & Revenus Pajkom");
              setGrid(DEFAULT_BUSINESS_SHEET.map((r) => [...r]));
            }}
            className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
          >
            <MaterialIcon name="add_chart" className="text-[17px]" />
            <span>Modèle CA</span>
          </button>

          <label className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-outline-variant bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft">
            <MaterialIcon name="upload_file" className="text-[17px]" />
            <span>Importer CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsv}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Saved Spreadsheets Strip */}
      {spreadsheets.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-surface-variant-text">
            Fichiers enregistrés :
          </span>
          {spreadsheets.map((sheet) => (
            <button
              key={sheet.id}
              type="button"
              onClick={() => {
                setSheetId(sheet.id);
                setTitle(sheet.title);
                setGrid(parseSavedGrid(sheet.sheet_data));
              }}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold",
                sheet.id === sheetId
                  ? "bg-deep-charcoal text-sun-gold"
                  : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
              )}
            >
              <MaterialIcon name="table_chart" className="text-[15px]" />
              <span>{sheet.title}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Main Sheet Container */}
      <section className="flex flex-col gap-3 rounded-[24px] border-2 border-[#111111] bg-white p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Titre de la feuille de calcul"
            className="min-h-10 flex-1 rounded-xl border border-outline-variant bg-surface-canvas px-3.5 text-sm font-semibold text-[#111111]"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={addRow}
              className="min-h-10 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-surface-canvas"
            >
              + Ligne
            </button>
            <button
              type="button"
              onClick={addColumn}
              className="min-h-10 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-surface-canvas"
            >
              + Col.
            </button>
            <button
              type="button"
              onClick={removeLastRow}
              className="min-h-10 rounded-full border border-outline-variant bg-white px-2.5 text-xs font-semibold text-muted-gray hover:bg-surface-canvas"
            >
              - Ligne
            </button>
            <button
              type="button"
              onClick={removeLastColumn}
              className="min-h-10 rounded-full border border-outline-variant bg-white px-2.5 text-xs font-semibold text-muted-gray hover:bg-surface-canvas"
            >
              - Col.
            </button>
            <button
              type="button"
              onClick={handleExportXlsx}
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-comoros-green px-3.5 text-xs font-semibold text-white"
            >
              <MaterialIcon name="download" className="text-[16px]" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-sun-gold-soft"
            >
              <span>CSV</span>
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSaveSheet}
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-sun-gold px-4 text-xs font-semibold text-charcoal-deep"
            >
              <MaterialIcon name="save" className="text-[16px]" />
              <span>Enregistrer</span>
            </button>
            {sheetId ? (
              <button
                type="button"
                disabled={isPending}
                aria-label="Supprimer la feuille"
                onClick={() =>
                  startTransition(async () => {
                    const res = await deleteAdminDocumentAction(sheetId);
                    onNotify(res.success ? "success" : "error", res.message);
                    if (res.success) {
                      createEmptyExcel();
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
        </div>

        {/* Formula Bar */}
        <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-canvas px-3 py-1.5">
          <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-deep-charcoal px-2 py-1 font-mono text-xs font-bold text-sun-gold">
            {activeRefLabel}
          </span>
          <span className="font-mono text-xs font-bold text-muted-gray">fx</span>
          <input
            type="text"
            value={activeRawValue}
            onChange={(e) =>
              updateCell(activeCell.r, activeCell.c, e.target.value)
            }
            placeholder="Texte, nombre ou formule (ex: =SUM(D2:D6), =B2*C2)"
            className="min-h-9 flex-1 border-0 bg-transparent font-mono text-xs text-[#111111] focus:ring-0"
          />
          {activeRawValue.startsWith("=") ? (
            <span className="rounded-lg bg-sun-gold-soft px-2.5 py-1 font-mono text-xs font-bold text-charcoal-deep tabular-nums">
              = {activeEvalValue}
            </span>
          ) : null}
        </div>

        {/* Interactive Grid */}
        <div className="overflow-x-auto rounded-2xl border border-outline-variant">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-surface-canvas text-surface-variant-text">
                <th className="w-10 border-r border-b border-outline-variant px-2 py-2 text-center font-mono">
                  #
                </th>
                {Array.from({ length: colCount }, (_, c) => (
                  <th
                    key={c}
                    className="border-r border-b border-outline-variant px-3 py-2 text-center font-mono font-bold"
                  >
                    {colIndexToLetter(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.map((row, r) => {
                const hasRowHeaderContent =
                  r === 0 && row.some((cell) => cell.trim() !== "");
                const isTotalRow =
                  r === grid.length - 1 &&
                  (row[0] ?? "").toUpperCase().includes("TOTAL");
                return (
                  <tr
                    key={r}
                    className={cn(
                      hasRowHeaderContent
                        ? "bg-deep-charcoal text-white"
                        : isTotalRow
                          ? "bg-sun-gold-soft font-bold text-[#111111]"
                          : "bg-white",
                    )}
                  >
                    <td className="border-r border-b border-outline-variant bg-surface-canvas px-2 py-1.5 text-center font-mono text-[11px] font-semibold text-muted-gray">
                      {r + 1}
                    </td>
                    {Array.from({ length: colCount }, (_, c) => {
                      const isActive = activeCell.r === r && activeCell.c === c;
                      const rawVal = row[c] ?? "";
                      const displayVal = isActive
                        ? rawVal
                        : (evaluatedGrid[r]?.[c] ?? "");
                      const isNumeric =
                        !isActive &&
                        displayVal !== "" &&
                        !Number.isNaN(Number(displayVal));

                      return (
                        <td
                          key={c}
                          className={cn(
                            "border-r border-b border-outline-variant p-0",
                            isActive && "ring-2 ring-inset ring-sun-gold",
                          )}
                        >
                          <input
                            type="text"
                            value={
                              isNumeric
                                ? Number(displayVal).toLocaleString("fr-FR")
                                : displayVal
                            }
                            onFocus={() => setActiveCell({ r, c })}
                            onChange={(e) => updateCell(r, c, e.target.value)}
                            className={cn(
                              "min-h-9 w-full border-0 bg-transparent px-2.5 py-1.5 text-xs focus:outline-none",
                              hasRowHeaderContent
                                ? "font-semibold text-white"
                                : "text-[#111111]",
                              isNumeric && "text-right font-mono tabular-nums",
                            )}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

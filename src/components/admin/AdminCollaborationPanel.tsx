"use client";

import { useState, useTransition } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  createAdminNoteAction,
  deleteAdminNoteAction,
  updateAdminNoteStatusAction,
} from "@/lib/actions/admin-office";
import { cn } from "@/lib/utils";
import type {
  AdminDocumentRow,
  AdminNoteCategory,
  AdminNotePriority,
  AdminNoteRow,
  AdminNoteStatus,
} from "@/types/database";

interface AdminCollaborationPanelProps {
  notes: AdminNoteRow[];
  documents: AdminDocumentRow[];
  onRefresh: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const CATEGORY_META: Record<
  AdminNoteCategory,
  { label: string; icon: string; badgeClass: string }
> = {
  decision: {
    label: "Décision",
    icon: "gavel",
    badgeClass: "bg-deep-charcoal text-sun-gold",
  },
  task: {
    label: "Tâche",
    icon: "check_box",
    badgeClass: "bg-comoros-green text-white",
  },
  alert: {
    label: "Alerte",
    icon: "priority_high",
    badgeClass: "bg-flag-red text-white",
  },
  note: {
    label: "Note",
    icon: "sticky_note_2",
    badgeClass: "bg-sun-gold-soft text-charcoal-deep",
  },
};

export function AdminCollaborationPanel({
  notes,
  documents,
  onRefresh,
  onNotify,
}: AdminCollaborationPanelProps) {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<AdminNoteCategory>("decision");
  const [priority, setPriority] = useState<AdminNotePriority>("normal");
  const [documentId, setDocumentId] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<AdminNoteStatus | "all">(
    "all",
  );
  const [isPending, startTransition] = useTransition();

  const docMap = new Map(documents.map((d) => [d.id, d.title]));
  const visibleNotes = notes.filter((n) =>
    filterStatus === "all" ? true : n.status === filterStatus,
  );

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!content.trim()) return;
    startTransition(async () => {
      const res = await createAdminNoteAction({
        document_id: documentId || null,
        category,
        priority,
        content,
      });
      onNotify(res.success ? "success" : "error", res.message);
      if (res.success) {
        setContent("");
        setDocumentId("");
        onRefresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
          Collaboration, Décisions &amp; Suivi Équipe
        </h1>
        <p className="text-sm text-surface-variant-text">
          Consignez vos décisions de gestion, tâches opérationnelles et
          commentaires liés aux documents Pajkom.
        </p>
      </div>

      {/* Composer */}
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-[24px] border-2 border-[#111111] bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">Type</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AdminNoteCategory)}
              className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
            >
              <option value="decision">Décision stratégique</option>
              <option value="task">Tâche / Action</option>
              <option value="alert">Alerte modération / business</option>
              <option value="note">Note d&apos;équipe</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">
              Priorité
            </span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as AdminNotePriority)}
              className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs font-semibold"
            >
              <option value="high">Haute</option>
              <option value="normal">Normale</option>
              <option value="low">Basse</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#111111]">
              Lier à un document (optionnel)
            </span>
            <select
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              className="min-h-10 rounded-xl border border-outline-variant bg-surface-canvas px-3 text-xs"
            >
              <option value="">Aucun document lié</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <textarea
          rows={3}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ex : Valider le tarif sponsor 90 jours à 35 000 KMF et contacter les 3 pharmacies de Moroni..."
          className="rounded-2xl border border-outline-variant bg-surface-canvas p-3.5 text-sm text-[#111111] placeholder:text-muted-gray focus:border-deep-charcoal focus:bg-white"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-gold px-6 text-xs font-semibold text-charcoal-deep"
          >
            <MaterialIcon name="send" className="text-[17px]" />
            <span>Publier dans le journal</span>
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `Tout (${notes.length})` },
            {
              key: "open",
              label: `À faire (${notes.filter((n) => n.status === "open").length})`,
            },
            {
              key: "in_progress",
              label: `En cours (${notes.filter((n) => n.status === "in_progress").length})`,
            },
            {
              key: "done",
              label: `Validé (${notes.filter((n) => n.status === "done").length})`,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilterStatus(item.key)}
            className={cn(
              "min-h-9 rounded-full px-4 text-xs font-semibold tabular-nums",
              filterStatus === item.key
                ? "bg-deep-charcoal text-sun-gold"
                : "border border-outline-variant bg-white text-[#111111] hover:bg-sun-gold-soft",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Notes Feed */}
      {visibleNotes.length === 0 ? (
        <div className="rounded-[24px] border border-outline-variant bg-white p-8 text-center text-sm text-surface-variant-text">
          Aucune note collaborative dans cette vue. Enregistrez votre première
          décision ci-dessus !
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleNotes.map((note) => {
            const meta = CATEGORY_META[note.category];
            const linkedTitle = note.document_id
              ? docMap.get(note.document_id)
              : null;
            return (
              <article
                key={note.id}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-[22px] border bg-white p-4",
                  note.status === "done"
                    ? "border-outline-variant opacity-75"
                    : note.priority === "high"
                      ? "border-2 border-flag-red/60"
                      : "border-outline-variant",
                )}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          meta.badgeClass,
                        )}
                      >
                        <MaterialIcon name={meta.icon} className="text-[14px]" />
                        {meta.label}
                      </span>
                      {note.priority === "high" ? (
                        <span className="rounded-full bg-flag-red/12 px-2 py-0.5 text-[10px] font-bold text-flag-red">
                          Priorité haute
                        </span>
                      ) : null}
                    </div>
                    <span className="text-[11px] text-muted-gray tabular-nums">
                      {new Date(note.created_at).toLocaleString("fr-FR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>

                  <p
                    className={cn(
                      "whitespace-pre-line text-sm leading-relaxed text-[#111111]",
                      note.status === "done" && "line-through text-muted-gray",
                    )}
                  >
                    {note.content}
                  </p>

                  {linkedTitle ? (
                    <p className="inline-flex w-fit items-center gap-1 rounded-full bg-surface-canvas px-2.5 py-0.5 text-[11px] font-semibold text-surface-variant-text">
                      <MaterialIcon name="link" className="text-[14px]" />
                      <span>{linkedTitle}</span>
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2.5">
                  <span className="truncate text-[11px] text-muted-gray">
                    {note.author_email}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { key: "open", label: "À faire" },
                        { key: "in_progress", label: "En cours" },
                        { key: "done", label: "Validé" },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.key}
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await updateAdminNoteStatusAction(
                              note.id,
                              st.key,
                            );
                            onNotify(
                              res.success ? "success" : "error",
                              res.message,
                            );
                            if (res.success) onRefresh();
                          })
                        }
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          note.status === st.key
                            ? "bg-deep-charcoal text-sun-gold"
                            : "bg-surface-canvas text-surface-variant-text hover:bg-sun-gold-soft",
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={isPending}
                      aria-label="Supprimer la note"
                      onClick={() =>
                        startTransition(async () => {
                          const res = await deleteAdminNoteAction(note.id);
                          onNotify(
                            res.success ? "success" : "error",
                            res.message,
                          );
                          if (res.success) onRefresh();
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-flag-red hover:bg-flag-red/10"
                    >
                      <MaterialIcon name="delete" className="text-[16px]" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

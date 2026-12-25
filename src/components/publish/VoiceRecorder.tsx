"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Mic, Square, Trash2 } from "lucide-react";

const MAX_RECORD_SECONDS = 30;

interface VoiceRecorderProps {
  onChange: (file: File | null) => void;
  variant?: "bento" | "compact";
  existingLabel?: string | null;
}

export function VoiceRecorder({
  onChange,
  variant = "bento",
  existingLabel = null,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
    setIsRecording(false);
  }

  async function startRecording() {
    setError(null);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Votre navigateur ne permet pas l'enregistrement vocal. Vous pouvez écrire une description.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ];
      const supportedType = preferredTypes.find((t) =>
        MediaRecorder.isTypeSupported(t),
      );

      const recorder = supportedType
        ? new MediaRecorder(stream, {
            mimeType: supportedType,
            audioBitsPerSecond: 32000,
          })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const mimeType = (recorder.mimeType || "audio/webm").split(";")[0] || "audio/webm";
        const ext = mimeType.includes("mp4")
          ? "mp4"
          : mimeType.includes("ogg")
            ? "ogg"
            : "webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const file = new File([blob], `vocal-${Date.now()}.${ext}`, {
          type: mimeType,
        });

        if (previewUrl) URL.revokeObjectURL(previewUrl);
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        onChange(file);

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= MAX_RECORD_SECONDS) {
            stopRecording();
            return MAX_RECORD_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError("Accès au micro refusé. Autorisez le micro pour enregistrer.");
    }
  }

  function clearRecording() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSeconds(0);
    onChange(null);
  }

  if (variant === "compact") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 rounded-full bg-deep-charcoal p-1.5 pr-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              aria-label={
                isRecording
                  ? "Arrêter l'enregistrement"
                  : "Réenregistrer le message vocal"
              }
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-electric-lime text-charcoal-deep transition-transform hover:scale-105"
            >
              {isRecording ? (
                <Square className="h-5 w-5 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <span className="truncate text-sm font-medium tabular-nums">
              {isRecording
                ? `Enregistrement... ${seconds}s / ${MAX_RECORD_SECONDS}s`
                : previewUrl
                  ? `Nouveau vocal prêt (${seconds}s)`
                  : existingLabel
                    ? existingLabel
                    : "Ajouter / réenregistrer le vocal (30s max)"}
            </span>
          </div>

          {previewUrl && !isRecording ? (
            <button
              type="button"
              onClick={clearRecording}
              aria-label="Supprimer le nouveau vocal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal-surface text-dark-surface-variant-text hover:text-white"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <AudioLines
              className="h-5 w-5 shrink-0 text-electric-lime"
              aria-hidden="true"
            />
          )}
        </div>

        {previewUrl ? (
          <audio src={previewUrl} controls className="h-10 w-full" />
        ) : null}

        {error ? (
          <p className="text-sm font-medium text-error-red">{error}</p>
        ) : null}
      </div>
    );
  }

  /* Bento variant for /publier (Stitch signature Deep Charcoal card) */
  return (
    <article className="flex flex-col items-center gap-4 rounded-[32px] bg-deep-charcoal p-6 text-center text-white md:p-8">
      <button
        type="button"
        onClick={isRecording ? stopRecording : startRecording}
        aria-label={
          isRecording
            ? "Arrêter l'enregistrement vocal"
            : "Enregistrer un message vocal"
        }
        className={`inline-flex h-20 w-20 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 ${
          isRecording
            ? "animate-pulse bg-warning text-charcoal-deep"
            : "bg-electric-lime text-charcoal-deep"
        }`}
      >
        {isRecording ? (
          <Square className="h-8 w-8 fill-current" aria-hidden="true" />
        ) : (
          <Mic className="h-9 w-9" aria-hidden="true" />
        )}
      </button>

      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-[-0.01em] text-white">
          {isRecording
            ? `Parlez maintenant (${seconds}s / ${MAX_RECORD_SECONDS}s)`
            : "Parlez 30 sec pour vous présenter"}
        </h2>
        <p className="max-w-xs text-sm text-dark-surface-variant-text">
          {isRecording
            ? "Appuyez sur le bouton pour arrêter."
            : "Idéal pour présenter votre savoir-faire en français ou en shikomori."}
        </p>
      </div>

      {previewUrl && !isRecording ? (
        <div className="flex w-full flex-col gap-2 rounded-2xl bg-charcoal-surface p-3">
          <audio src={previewUrl} controls className="h-10 w-full" />
          <button
            type="button"
            onClick={clearRecording}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-medium text-white hover:text-electric-lime"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Effacer et réenregistrer</span>
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-2xl bg-charcoal-surface px-4 py-2 text-sm text-warning">
          {error}
        </p>
      ) : null}
    </article>
  );
}

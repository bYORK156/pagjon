"use client";

import { useEffect, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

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
        const mimeType =
          (recorder.mimeType || "audio/webm").split(";")[0] || "audio/webm";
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
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 ${
                isRecording
                  ? "animate-pulse bg-flag-red text-white"
                  : "bg-sun-gold text-charcoal-deep"
              }`}
            >
              <MaterialIcon
                name={isRecording ? "stop" : "mic"}
                filled={isRecording}
                className="text-[22px]"
              />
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
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-charcoal-surface text-dark-surface-variant-text hover:text-white"
            >
              <MaterialIcon name="delete" className="text-[20px]" />
            </button>
          ) : (
            <MaterialIcon
              name="graphic_eq"
              className="text-[22px] text-sun-gold"
            />
          )}
        </div>

        {previewUrl ? (
          <audio src={previewUrl} controls className="h-10 w-full" />
        ) : null}

        {error ? (
          <p className="text-sm font-medium text-flag-red">{error}</p>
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
            ? "animate-pulse bg-flag-red text-white"
            : "bg-sun-gold text-charcoal-deep"
        }`}
      >
        <MaterialIcon
          name={isRecording ? "stop" : "mic"}
          filled={isRecording}
          className="text-[36px]"
        />
      </button>

      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-[-0.01em] text-white tabular-nums">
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
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-deep-charcoal px-4 text-sm font-medium text-white hover:text-sun-gold"
          >
            <MaterialIcon name="delete" className="text-[18px]" />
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

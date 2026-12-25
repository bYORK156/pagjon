"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Pause, Play } from "lucide-react";

interface AudioPlayerProps {
  src: string;
  title?: string;
}

function formatSeconds(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0:00";
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function AudioPlayer({
  src,
  title = "Écouter la présentation vocale",
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onTimeUpdate = () => setCurrentTime(el.currentTime);
    const onLoadedMetadata = () => setDuration(el.duration);
    const onError = () => {
      setIsPlaying(false);
      setHasError(true);
    };

    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("loadedmetadata", onLoadedMetadata);
    el.addEventListener("error", onError);

    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("loadedmetadata", onLoadedMetadata);
      el.removeEventListener("error", onError);
    };
  }, []);

  async function togglePlayback() {
    const el = audioRef.current;
    if (!el) return;
    setHasError(false);

    try {
      if (el.paused) {
        await el.play();
      } else {
        el.pause();
      }
    } catch {
      setHasError(true);
    }
  }

  function handleSeek(event: React.MouseEvent<HTMLDivElement>) {
    const el = audioRef.current;
    if (!el || !Number.isFinite(duration) || duration <= 0) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    el.currentTime = ratio * duration;
    setCurrentTime(el.currentTime);
  }

  const progress =
    duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <article className="flex flex-col gap-3 rounded-[28px] bg-deep-charcoal p-5 text-white md:p-6">
      <audio ref={audioRef} src={src} preload="none" />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? "Mettre en pause" : title}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-electric-lime text-charcoal-deep transition-transform duration-150 hover:scale-105 active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-white">{title}</p>
            <p className="text-sm font-medium text-dark-surface-variant-text tabular-nums">
              {hasError
                ? "Audio temporairement indisponible"
                : duration > 0
                  ? `${formatSeconds(currentTime)} / ${formatSeconds(duration)}`
                  : "Note vocale · Français & Shikomori"}
            </p>
          </div>
        </div>

        <AudioLines
          className="h-6 w-6 shrink-0 text-electric-lime"
          aria-hidden="true"
        />
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        onClick={handleSeek}
        className="h-2 w-full cursor-pointer overflow-hidden rounded-full bg-charcoal-surface"
      >
        <div
          className="h-full rounded-full bg-electric-lime transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
    </article>
  );
}

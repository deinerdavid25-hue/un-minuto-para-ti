"use client";

import { usePathname } from "next/navigation";
import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Music2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BIRTHDAY_TRACKS = [
  { src: "/assets/tu-cumpleaños--letra-oficial.mp3", label: "Tu Cumpleaños" },
  { src: "/assets/video-letra.mp3", label: "Video Letra" },
];

const NORMAL_TRACKS = [
  { src: "/assets/lanotamaslinda.mp3", label: "La nota más linda" },
  { src: "/assets/reencuentro.mp3", label: "Reencuentro" },
  { src: "/assets/sentir-vallenato.mp3", label: "Sentir vallenato" },
  { src: "/assets/video-oficial.mp3", label: "Video oficial" },
];



function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MusicPlayer() {
  const pathname = usePathname();
  const today = new Date();
  const isBirthday = today.getDate() === 12 && today.getMonth() + 1 === 5;
  const isLetterPage = pathname === "/dashboard/letter";
  
  const [extraTracks, setExtraTracks] = useState<{src: string, label: string}[]>([]);
  const [isUploadingSong, setIsUploadingSong] = useState(false);
  const [songUploadError, setSongUploadError] = useState<string | null>(null);
  const songInputRef = useRef<HTMLInputElement | null>(null);

  const baseTracks = (isLetterPage && isBirthday) ? BIRTHDAY_TRACKS : NORMAL_TRACKS;
  const TRACKS = [...baseTracks, ...extraTracks];

  const [musicGateOpen, setMusicGateOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [loopAll, setLoopAll] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  
  const isPlayingRef = useRef(isPlaying);
  const loopAllRef = useRef(loopAll);
  isPlayingRef.current = isPlaying;
  loopAllRef.current = loopAll;

  useEffect(() => {
    try {
      const consent = localStorage.getItem("music_consent");
      if (!consent) {
        setMusicGateOpen(true);
      }
      const stored = localStorage.getItem("extra_tracks");
      if (stored) {
        setExtraTracks(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleUploadSong = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingSong(true);
    setSongUploadError(null);
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!)
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/video/upload`,
        { method: "POST", body: formData }
      )
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json()
      
      const label = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      const newTrack = { src: data.secure_url, label };
      setExtraTracks(prev => {
        const next = [...prev, newTrack];
        localStorage.setItem("extra_tracks", JSON.stringify(next));
        return next;
      });
    } catch(err) {
      console.error("Error uploading song", err);
      setSongUploadError("No se pudo subir la canción. Inténtalo de nuevo.");
    } finally {
      setIsUploadingSong(false);
      if (e.target) e.target.value = "";
    }
  }

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
  }, [volume]);

  useEffect(() => {
    setTrackIndex(0);
  }, [isLetterPage, isBirthday]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const t = TRACKS[trackIndex] || TRACKS[0];
    if (!t) return;
    
    // Si ya estamos reproduciendo o por reproducir esta pista, no recargamos
    if (el.src.endsWith(t.src) || el.src === t.src) return;

    el.pause();
    el.src = t.src;
    el.load();
    setCurrentTime(0);
    setDuration(0);
    if (isPlayingRef.current) {
      void el.play().catch(() => setIsPlaying(false));
    }
  }, [trackIndex, TRACKS]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => setCurrentTime(el.currentTime);
    const onDur = () => {
      const d = el.duration;
      setDuration(Number.isFinite(d) ? d : 0);
    };
    const onEnded = () => {
      if (loopAllRef.current) {
        setTrackIndex((i) => (i + 1) % TRACKS.length);
        return;
      }
      setIsPlaying(false);
    };
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("durationchange", onDur);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("durationchange", onDur);
      el.removeEventListener("ended", onEnded);
    };
  }, [TRACKS.length]);

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, []);

  const prevTrack = useCallback(() => {
    setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  }, [TRACKS.length]);

  const nextTrack = useCallback(() => {
    setTrackIndex((i) => (i + 1) % TRACKS.length);
    setIsPlaying(true);
  }, [TRACKS.length]);

  const onProgressPointer = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = audioRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar || !duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      el.currentTime = ratio * duration;
      setCurrentTime(el.currentTime);
    },
    [duration]
  );

  const dismissMusicGate = useCallback((startMusic: boolean) => {
    setMusicGateOpen(false);
    try {
      localStorage.setItem("music_consent", startMusic ? "yes" : "no");
    } catch (e) {
      console.error(e);
    }
    if (startMusic) {
      setIsPlaying(true);
      queueMicrotask(() => {
        void audioRef.current?.play().catch(() => setIsPlaying(false));
      });
    }
  }, []);

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <audio ref={audioRef} preload="metadata" className="hidden" />

      <AnimatePresence>
        {musicGateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0a0303]/85 p-6 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="music-gate-title"
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="max-w-sm rounded-2xl border border-rose-700/50 bg-[#1f0a0d] p-8 text-center shadow-2xl shadow-rose-950/60"
            >
              <p
                id="music-gate-title"
                className="font-[family-name:var(--font-playfair),Georgia,serif] text-xl leading-snug text-rose-50 [text-shadow:0_2px_12px_rgba(0,0,0,0.75)]"
              >
                {isBirthday ? "¿Quieres música especial de cumpleaños? 🎂" : "¿Quieres música mientras navegas?"}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-rose-100/95 [text-shadow:0_1px_6px_rgba(0,0,0,0.65)]">
                Puedes usar los controles abajo en cualquier momento.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => dismissMusicGate(true)}
                  className="rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-rose-900/40 transition hover:bg-rose-400"
                >
                  Sí, por favor
                </button>
                <button
                  type="button"
                  onClick={() => dismissMusicGate(false)}
                  className="rounded-full border border-rose-700/60 bg-rose-950/50 px-6 py-3 text-sm font-medium text-rose-100 transition hover:bg-rose-900/40"
                >
                  Ahora no
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-[80px] right-4 z-[55] flex flex-col items-end">
        <AnimatePresence mode="wait">
          {isExpanded ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-[calc(100vw-2rem)] max-w-[340px] rounded-2xl border border-rose-800/55 bg-[#120608]/95 px-4 py-4 shadow-2xl shadow-black/50 backdrop-blur-md"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 text-rose-100">
                  <Volume2 className="size-4 shrink-0 text-rose-300/90" strokeWidth={1.5} aria-hidden />
                  <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-rose-50/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.65)]">
                    {TRACKS[trackIndex]?.label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLoopAll((v) => !v)}
                    aria-pressed={loopAll}
                    aria-label={loopAll ? "Repetir lista activado" : "Activar repetir lista"}
                    className={cn(
                      "rounded-full p-1.5 transition",
                      loopAll
                        ? "bg-rose-600/50 text-rose-50"
                        : "text-rose-300/70 hover:bg-rose-950/60 hover:text-rose-100"
                    )}
                  >
                    <Repeat className="size-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="rounded-full p-1 text-rose-300/80 transition hover:bg-rose-950/60 hover:text-rose-100"
                    aria-label="Colapsar reproductor"
                  >
                    <ChevronDown className="size-5" />
                  </button>
                </div>
              </div>

              <div
                ref={progressBarRef}
                role="slider"
                aria-valuenow={Math.round(progressPct)}
                aria-valuemin={0}
                aria-valuemax={100}
                tabIndex={0}
                onClick={onProgressPointer}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  const el = audioRef.current;
                  if (!el || !duration) return;
                  const delta = duration * 0.05 * (e.key === "ArrowRight" ? 1 : -1);
                  el.currentTime = Math.min(duration, Math.max(0, el.currentTime + delta));
                  setCurrentTime(el.currentTime);
                }}
                className="group mb-4 h-2 w-full cursor-pointer rounded-full bg-rose-950/80 outline-none ring-rose-400/30 focus-visible:ring-2"
              >
                <div
                  className="pointer-events-none h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-300 shadow-[0_0_12px_rgba(251,113,133,0.35)]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={prevTrack}
                    className="rounded-full p-2 text-rose-100 transition hover:bg-rose-900/60"
                    aria-label="Canción anterior"
                  >
                    <SkipBack className="size-5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex size-11 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-900/40 transition hover:bg-rose-400"
                    aria-label={isPlaying ? "Pausar" : "Reproducir"}
                  >
                    {isPlaying ? (
                      <Pause className="size-5" fill="currentColor" strokeWidth={1.5} />
                    ) : (
                      <Play className="size-5 pl-0.5" fill="currentColor" strokeWidth={1.5} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={nextTrack}
                    className="rounded-full p-2 text-rose-100 transition hover:bg-rose-900/60"
                    aria-label="Canción siguiente"
                  >
                    <SkipForward className="size-5" strokeWidth={1.75} />
                  </button>
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-2 pl-1">
                  {/* cspell:disable-next-line */}
                  <span className="shrink-0 text-[10px] tabular-nums text-rose-200/80">
                    {formatClock(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Volumen"
                    className="h-1.5 w-full min-w-[3rem] max-w-[5rem] cursor-pointer accent-rose-400"
                  />
                  {/* cspell:disable-next-line */}
                  <span className="shrink-0 text-[10px] tabular-nums text-rose-200/80">
                    {formatClock(duration)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col items-center gap-2 border-t border-rose-800/40 pt-3">
                <input
                  type="file"
                  accept="audio/*"
                  ref={songInputRef}
                  className="hidden"
                  onChange={handleUploadSong}
                />
                <button
                  type="button"
                  disabled={isUploadingSong}
                  onClick={() => songInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-full border border-rose-700/60 bg-rose-950/40 px-3 py-1.5 text-[11px] font-medium text-rose-200 transition hover:bg-rose-900/60 disabled:opacity-60"
                >
                  <Upload className="size-3.5" />
                  {isUploadingSong ? "Subiendo..." : "+ Agregar canción"}
                </button>
                {songUploadError && (
                  <p className="text-center text-[11px] font-medium text-red-400">
                    {songUploadError}
                  </p>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="collapsed"
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 rounded-full border border-rose-800/55 bg-[#120608]/95 px-3 py-2 shadow-2xl shadow-black/50 backdrop-blur-md"
            >
              <button 
                type="button"
                onClick={() => setIsExpanded(true)} 
                className="flex items-center gap-2 pl-1 pr-2 outline-none"
              >
                <Music2 className="size-4 text-rose-400" />
                <span className="max-w-[12ch] truncate text-[11px] font-semibold tracking-wide text-rose-100">
                  {TRACKS[trackIndex]?.label}
                </span>
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="flex size-8 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-900/40 transition hover:bg-rose-400"
                aria-label={isPlaying ? "Pausar" : "Reproducir"}
              >
                {isPlaying ? (
                  <Pause className="size-3.5" fill="currentColor" strokeWidth={1.5} />
                ) : (
                  <Play className="size-3.5 pl-0.5" fill="currentColor" strokeWidth={1.5} />
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}


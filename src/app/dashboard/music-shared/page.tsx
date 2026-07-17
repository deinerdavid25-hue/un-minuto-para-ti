"use client";

import { useEffect, useRef, useState } from "react";
import {
  Music, Play, Pause, Trash2, ChevronDown, ChevronUp,
} from "lucide-react";
import {
  db, collection, onSnapshot, addDoc, deleteDoc,
  doc, query, orderBy, serverTimestamp,
} from "@/lib/firebase";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import type { Timestamp } from "firebase/firestore";

interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  publicId: string;
  uploadedBy: "Rosa" | "Deiner";
  uploadedAt: Timestamp;
}

function formatTime(s: number): string {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function formatDate(ts: Timestamp): string {
  return new Date(ts.seconds * 1000).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ── Audio player per track ────────────────────────────────────────────────────
function TrackPlayer({
  url,
  isPlaying,
  onPlay,
  onPause,
}: {
  url: string;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    };
    const onLoaded = () => setDuration(audio.duration);
    const onEnded = () => { onPause(); setProgress(0); setCurrentTime(0); };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("ended", onEnded);
    };
  }, [onPause]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  };

  return (
    <div className="mt-3 flex items-center gap-3">
      <audio ref={audioRef} src={url} preload="metadata" />
      <button
        type="button"
        onClick={isPlaying ? onPause : onPlay}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-400 transition hover:bg-rose-100"
        aria-label={isPlaying ? "Pausar" : "Reproducir"}
      >
        {isPlaying ? <Pause size={16} strokeWidth={1.5} /> : <Play size={16} strokeWidth={1.5} />}
      </button>
      <div className="flex flex-1 flex-col gap-1">
        <div
          className="relative h-1 cursor-pointer rounded-full bg-rose-100"
          onClick={handleSeek}
        >
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-rose-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between">
          <span className="text-xs text-gray-400">{formatTime(currentTime)}</span>
          <span className="text-xs text-gray-400">{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function MusicSharedPage() {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Upload form state
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formArtist, setFormArtist] = useState("");
  const [formBy, setFormBy] = useState<"Rosa" | "Deiner">("Rosa");
  const [formFile, setFormFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete state
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Real-time Firestore
  useEffect(() => {
    const q = query(collection(db, "shared_music"), orderBy("uploadedAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTracks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as MusicTrack)));
        setLoadError(null);
        setLoading(false);
      },
      (err) => {
        console.error("Error al escuchar las canciones:", err);
        setLoadError("No se pudieron cargar las canciones. Intentalo de nuevo.");
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => setPlayingId(null);
  }, []);

  const resetForm = () => {
    setFormTitle("");
    setFormArtist("");
    setFormBy("Rosa");
    setFormFile(null);
    setUploadError(null);
    setShowForm(false);
  };

  const handleUpload = async () => {
    if (!formTitle.trim() || !formFile) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { url, publicId } = await uploadToCloudinary(formFile, "para-rosa/music");
      await addDoc(collection(db, "shared_music"), {
        title: formTitle.trim(),
        artist: formArtist.trim(),
        url,
        publicId,
        uploadedBy: formBy,
        uploadedAt: serverTimestamp(),
      });
      resetForm();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Error al subir");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    try {
      await deleteDoc(doc(db, "shared_music", id));
      setPendingDeleteId(null);
      if (playingId === id) setPlayingId(null);
    } catch (err) {
      console.error("Error al eliminar la cancion:", err);
      setDeleteError("No se pudo eliminar la cancion. Intentalo de nuevo.");
    }
  };

  const trackCount = loading
    ? "—"
    : `${tracks.length} ${tracks.length === 1 ? "cancion" : "canciones"}`;

  return (
    <div
      className="min-h-dvh bg-white pb-32"
      onClick={() => setPendingDeleteId(null)}
    >
      {/* Sticky header */}
      <header className="sticky top-0 z-20 border-b border-rose-100 bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          <Music size={18} className="text-rose-300" strokeWidth={1.25} />
          <h1 className="font-serif text-xl text-rose-900">Nuestra musica</h1>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <p className="text-xs uppercase tracking-widest text-rose-300">
            Canciones de los dos
          </p>
          <span className="text-xs text-gray-400">{trackCount}</span>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-5 pt-6">
        {/* Upload toggle */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setShowForm((v) => !v); }}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 py-2 text-sm text-rose-400 transition hover:bg-rose-50"
        >
          {showForm ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {showForm ? "Cancelar" : "+ Agregar cancion"}
        </button>

        {/* Upload form */}
        {showForm && (
          <div
            className="mb-6 rounded-xl bg-rose-50 p-4 shadow-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Titulo *"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none placeholder:text-rose-300 focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
              />
              <input
                type="text"
                placeholder="Artista (opcional)"
                value={formArtist}
                onChange={(e) => setFormArtist(e.target.value)}
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none placeholder:text-rose-300 focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
              />
              <select
                value={formBy}
                onChange={(e) => setFormBy(e.target.value as "Rosa" | "Deiner")}
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
              >
                <option value="Rosa">Rosa</option>
                <option value="Deiner">Deiner</option>
              </select>

              {/* File drop area */}
              <div
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose-200 p-6 text-center transition hover:border-rose-300"
                onClick={() => fileInputRef.current?.click()}
              >
                <Music size={24} className="mb-2 text-rose-300" strokeWidth={1.25} />
                <p className="text-sm text-rose-400">
                  {formFile ? formFile.name : "Seleccionar archivo de audio"}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={(e) => setFormFile(e.target.files?.[0] ?? null)}
                />
              </div>

              {uploading && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-rose-100">
                  <div className="h-full w-full animate-pulse rounded-full bg-rose-400" />
                </div>
              )}
              {uploadError && (
                <p className="text-xs text-rose-400">{uploadError}</p>
              )}

              <button
                type="button"
                disabled={uploading || !formTitle.trim() || !formFile}
                onClick={handleUpload}
                className="w-full rounded-lg bg-rose-400 py-2 text-sm text-white transition hover:bg-rose-500 disabled:opacity-40"
              >
                {uploading ? "Subiendo..." : "Guardar"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="text-center text-xs text-gray-400 transition hover:text-gray-600"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {deleteError && (
          <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-center text-xs text-rose-400">
            {deleteError}
          </p>
        )}

        {/* Track list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-400" />
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Music size={36} className="mb-3 text-rose-200" strokeWidth={1} />
            <p className="max-w-xs text-center text-sm text-rose-400">{loadError}</p>
          </div>
        ) : tracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Music size={36} className="mb-3 text-rose-200" strokeWidth={1} />
            <p className="text-sm text-rose-300">Todavia no hay canciones</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tracks.map((track) => {
              const isPending = pendingDeleteId === track.id;
              return (
                <div
                  key={track.id}
                  className="rounded-xl border border-rose-50 bg-white p-4 shadow-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Top row */}
                  <div className="flex items-start gap-3">
                    <Music size={16} className="mt-0.5 shrink-0 text-rose-300" strokeWidth={1.25} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {track.title}
                      </p>
                      {track.artist && (
                        <p className="text-xs text-gray-400">{track.artist}</p>
                      )}
                    </div>
                    {/* Delete */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isPending && (
                        <span className="text-xs text-rose-400">Eliminar?</span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          isPending ? handleDelete(track.id) : setPendingDeleteId(track.id);
                        }}
                        className={`transition ${isPending ? "text-rose-400" : "text-gray-300 hover:text-rose-400"}`}
                        aria-label="Eliminar cancion"
                      >
                        <Trash2 size={14} strokeWidth={isPending ? 2 : 1.5} />
                      </button>
                    </div>
                  </div>

                  {/* Meta row */}
                  <div className="mt-2 flex items-center gap-2">
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-400">
                      {track.uploadedBy}
                    </span>
                    {track.uploadedAt && (
                      <span className="ml-auto text-xs text-gray-400">
                        {formatDate(track.uploadedAt)}
                      </span>
                    )}
                  </div>

                  {/* Player */}
                  <TrackPlayer
                    url={track.url}
                    isPlaying={playingId === track.id}
                    onPlay={() => setPlayingId(track.id)}
                    onPause={() => setPlayingId(null)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

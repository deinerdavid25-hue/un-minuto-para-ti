"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera, ChevronLeft, ChevronRight, Heart,
  Loader2, Pencil, Sparkles, X, Video,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const STATIC_GALLERY: readonly { readonly src: string; readonly caption: string }[] = [
  { src: "/assets/foto1.jpeg", caption: "Un instante que guardo en el corazón." },
  { src: "/assets/foto2.jpeg", caption: "Tu sonrisa ilumina todo a tu alrededor." },
  { src: "/assets/foto3.jpeg", caption: "Contigo el tiempo se detiene un poco." },
  { src: "/assets/foto4.jpeg", caption: "Pequeños tesoros de nuestro camino." },
  { src: "/assets/foto5.jpeg", caption: "Rosa, mi lugar favorito eres tú." },
  { src: "/assets/foto6.jpeg", caption: "Cada foto cuenta una parte de nuestra historia." },
  { src: "/assets/foto7.jpeg", caption: "Para siempre, en cada recuerdo." },
  { src: "/assets/foto8.jpeg", caption: "Para Rosa — con todo mi amor." },
] as const;

type UploadedPhoto = { id: string; url: string; caption: string; uploadedAt: number };
type UploadedVideo = { id: string; url: string; uploadedAt: number };
type GridItem =
  | { kind: "loading"; id: string }
  | { kind: "upload"; id: string; url: string; caption: string }
  | { kind: "static"; src: string; caption: string };

function buildGridItems(
  uploaded: UploadedPhoto[],
  uploadingCount: number,
  customCaptions: Record<string, string>
): GridItem[] {
  const loading: GridItem[] = Array.from({ length: uploadingCount }).map((_, i) => ({
    kind: "loading", id: `loading-${i}`,
  }));
  const up: GridItem[] = uploaded.map((u) => ({
    kind: "upload", id: u.id, url: u.url, caption: u.caption,
  }));
  const st: GridItem[] = STATIC_GALLERY.map((g) => ({
    kind: "static", src: g.src, caption: customCaptions[g.src] ?? g.caption,
  }));
  return [...loading, ...up, ...st];
}

export default function MemoriesPage() {
  const [uploaded, setUploaded] = useState<UploadedPhoto[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedVideos, setUploadedVideos] = useState<UploadedVideo[]>([]);
  const [uploadingVideoCount, setUploadingVideoCount] = useState(0);
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  // Estado de edición de captions
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState("");
  const [customCaptions, setCustomCaptions] = useState<Record<string, string>>({});

  // Tab activo: fotos o videos
  const [activeTab, setActiveTab] = useState<"photos" | "videos">("photos");

  // Carga recursos de Cloudinary directamente sin whitelist
  useEffect(() => {
    const loadResources = async () => {
      try {
        const res = await fetch("/api/cloudinary");
        const data = await res.json() as {
          photos: UploadedPhoto[];
          videos: UploadedVideo[];
          error?: string;
        };

        if (!res.ok || data.error) {
          throw new Error(data.error ?? `Request failed with status ${res.status}`);
        }

        // Restaurar captions editados en fotos de Cloudinary
        const savedCaptions: Record<string, string> = JSON.parse(
          localStorage.getItem("memories_captions") ?? "{}"
        );
        const photosWithCaptions = data.photos.map((p: UploadedPhoto) => ({
          ...p,
          caption: savedCaptions[p.id] ?? p.caption,
        }));

        // Fotos locales como fallback (las que no están en Cloudinary)
        const localPhotos: UploadedPhoto[] = JSON.parse(
          localStorage.getItem("memories_photos") ?? "[]"
        );
        const cloudinaryIds = new Set(photosWithCaptions.map((p) => p.id));
        const onlyLocal = localPhotos.filter((p) => !cloudinaryIds.has(p.id));

        setUploaded([...photosWithCaptions, ...onlyLocal]);
        setUploadedVideos(data.videos);

        // Cargar captions personalizados de fotos estáticas
        if (Object.keys(savedCaptions).length > 0) {
          setCustomCaptions(savedCaptions);
        }
        setLoadError(null);
      } catch (err) {
        console.error("Error cargando recursos:", err);
        setLoadError(
          "No se pudieron cargar las fotos y videos guardados. Mostrando lo disponible sin conexion."
        );
        // Fallback local si la carga remota falla
        try {
          const localPhotos: UploadedPhoto[] = JSON.parse(
            localStorage.getItem("memories_photos") ?? "[]"
          );
          const localVideos: UploadedVideo[] = JSON.parse(
            localStorage.getItem("memories_videos") ?? "[]"
          );
          setUploaded(localPhotos);
          setUploadedVideos(localVideos);
        } catch (localErr) {
          console.error("Error leyendo recursos locales:", localErr);
        }
      }
    };
    loadResources();
  }, []);

  const gridItems = useMemo(
    () => buildGridItems(uploaded, uploadingCount, customCaptions),
    [uploaded, uploadingCount, customCaptions]
  );
  const lightboxItems = useMemo(
    () => gridItems.filter((i) => i.kind !== "loading"),
    [gridItems]
  );
  const n = lightboxItems.length;

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const openAt = useCallback((item: GridItem) => {
    const idx = lightboxItems.findIndex((x) =>
      (x.kind === "upload" && item.kind === "upload" && x.id === item.id) ||
      (x.kind === "static" && item.kind === "static" && x.src === item.src)
    );
    setActiveIndex(idx >= 0 ? idx : 0);
    setLightboxOpen(true);
  }, [lightboxItems]);

  const goPrev = useCallback(() => {
    if (n === 0) return;
    setActiveIndex((i) => (i - 1 + n) % n);
  }, [n]);

  const goNext = useCallback(() => {
    if (n === 0) return;
    setActiveIndex((i) => (i + 1) % n);
  }, [n]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, goPrev, goNext]);

  // Subida de fotos — usa data.public_id como ID canónico
  const onFilesChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const list = e.target.files;
      if (!list?.length) return;
      const files = Array.from(list).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;

      setUploadingCount((prev) => prev + files.length);
      setUploadError(null);

      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const formData = new FormData();
          formData.append("file", file);
          if (uploadPreset) formData.append("upload_preset", uploadPreset);

          const res = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            { method: "POST", body: formData }
          );
          if (!res.ok) throw new Error("Error al subir");

          const data = await res.json() as { public_id: string; secure_url: string };

          const base = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          const caption =
            base.trim().length > 0
              ? `Nuevo recuerdo · ${base}`
              : "Un momento capturado solo para nosotros.";

          const newPhoto: UploadedPhoto = {
            id: data.public_id,         // ← ID canónico de Cloudinary
            url: data.secure_url,
            caption,
            uploadedAt: Date.now(),
          };

          setUploaded((prev) => {
            const next = [newPhoto, ...prev];
            localStorage.setItem("memories_photos", JSON.stringify(next));
            return next;
          });
        } catch {
          setUploadError("Error al subir alguna(s) foto(s). Intenta de nuevo.");
        } finally {
          setUploadingCount((prev) => Math.max(0, prev - 1));
        }
      }
      if (e.target) e.target.value = "";
    },
    []
  );

  const handleDelete = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setUploaded((prev) => {
      const next = prev.filter((p) => p.id !== id);
      localStorage.setItem("memories_photos", JSON.stringify(next));
      return next;
    });
  }, []);

  const handleSaveCaption = useCallback((item: GridItem) => {
    if (item.kind === "upload") {
      setUploaded((prev) => {
        const next = prev.map((p) =>
          p.id === item.id ? { ...p, caption: editingCaption } : p
        );
        localStorage.setItem("memories_photos", JSON.stringify(next));
        return next;
      });
      // También persistir en memories_captions para restaurar al recargar
      setCustomCaptions((prev) => {
        const next = { ...prev, [item.id]: editingCaption };
        localStorage.setItem("memories_captions", JSON.stringify(next));
        return next;
      });
    } else if (item.kind === "static") {
      setCustomCaptions((prev) => {
        const next = { ...prev, [item.src]: editingCaption };
        localStorage.setItem("memories_captions", JSON.stringify(next));
        return next;
      });
    }
    setEditingId(null);
  }, [editingCaption]);

  // Subida de videos — usa data.public_id como ID canónico
  const onVideosChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;
    const files = Array.from(list).filter((f) => f.type.startsWith("video/"));
    if (!files.length) return;

    setUploadingVideoCount((prev) => prev + files.length);
    setVideoUploadError(null);

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const formData = new FormData();
        formData.append("file", file);
        if (uploadPreset) formData.append("upload_preset", uploadPreset);

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
          { method: "POST", body: formData }
        );
        if (!res.ok) throw new Error("Error al subir video");

        const data = await res.json() as { public_id: string; secure_url: string };

        const newVideo: UploadedVideo = {
          id: data.public_id,           // ← ID canónico de Cloudinary
          url: data.secure_url,
          uploadedAt: Date.now(),
        };

        setUploadedVideos((prev) => {
          const next = [newVideo, ...prev];
          localStorage.setItem("memories_videos", JSON.stringify(next));
          return next;
        });
      } catch (err) {
        console.error("Error al subir video", err);
        setVideoUploadError("Error al subir alguno(s) video(s). Intenta de nuevo.");
      } finally {
        setUploadingVideoCount((prev) => Math.max(0, prev - 1));
      }
    }
    if (e.target) e.target.value = "";
  };

  const handleDeleteVideo = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setUploadedVideos((prev) => {
      const next = prev.filter((v) => v.id !== id);
      localStorage.setItem("memories_videos", JSON.stringify(next));
      return next;
    });
  };

  const current = lightboxItems[activeIndex] ?? lightboxItems[0];

  return (
    <div className="relative min-h-dvh overflow-hidden pb-52 pt-6">

      {/* Fondos decorativos */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        aria-hidden
        style={{
          backgroundImage: `radial-gradient(ellipse 80% 50% at 50% -20%, #fb7185 0%, transparent 55%),
            radial-gradient(ellipse 60% 40% at 100% 60%, #9f1239 0%, transparent 45%),
            radial-gradient(ellipse 50% 35% at 0% 80%, #881337 0%, transparent 40%)`,
        }}
      />
      <div className="pointer-events-none absolute -right-16 top-24 h-48 w-48 rounded-full bg-rose-600/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-12 bottom-40 h-40 w-40 rounded-full bg-pink-400/20 blur-3xl" aria-hidden />

      {/* Header */}
      <header className="relative z-10 px-5 text-center">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-2 inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-950/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-50 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]"
        >
          <Sparkles className="size-3 text-amber-100" strokeWidth={1.5} aria-hidden />
          Para Rosa
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="font-[family-name:var(--font-playfair),Georgia,serif] text-3xl font-light tracking-tight text-rose-50 sm:text-4xl [text-shadow:0_2px_14px_rgba(0,0,0,0.9),0_0_24px_rgba(251,113,133,0.25)]"
        >
          Nuestros recuerdos
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mx-auto mt-3 max-w-sm text-sm font-medium leading-relaxed text-rose-50/95 [text-shadow:0_1px_8px_rgba(0,0,0,0.88)]"
        >
          Toca una foto para verla con calma. En el visor puedes usar las flechas del teclado.
        </motion.p>
      </header>

      {/* Tabs Fotos / Videos */}
      <div className="relative z-10 mt-6 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("photos")}
          className={cn(
            "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all",
            activeTab === "photos"
              ? "bg-rose-500 text-white shadow-md shadow-rose-900/40"
              : "border border-rose-400/30 bg-rose-950/50 text-rose-300 hover:bg-rose-900/60 hover:text-rose-100"
          )}
        >
          <Camera size={15} aria-hidden /> Fotos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("videos")}
          className={cn(
            "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all",
            activeTab === "videos"
              ? "bg-rose-500 text-white shadow-md shadow-rose-900/40"
              : "border border-rose-400/30 bg-rose-950/50 text-rose-300 hover:bg-rose-900/60 hover:text-rose-100"
          )}
        >
          <Video size={15} aria-hidden /> Videos
        </button>
      </div>

      {loadError && (
        <div className="relative z-10 mx-auto mt-6 max-w-sm px-4">
          <p className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-center text-sm font-medium text-rose-100">
            {loadError}
          </p>
        </div>
      )}

      {/* Sección de fotos */}
      {activeTab === "photos" && (
        <>
        <div className="relative z-10 mt-6 flex flex-col items-center gap-4 px-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={onFilesChange}
          />
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-gradient-to-r from-rose-900/80 to-rose-950/90 px-5 py-2.5 text-sm font-medium text-rose-50 shadow-lg shadow-black/30 [text-shadow:0_1px_4px_rgba(0,0,0,0.8)] transition hover:border-rose-300/50 hover:from-rose-800/90 hover:to-rose-900/95"
          >
            <Camera className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
            Subir un recuerdo
          </motion.button>
          {uploadingCount > 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium text-rose-300 animate-pulse">
              Subiendo {uploadingCount} {uploadingCount === 1 ? "foto" : "fotos"}...
            </motion.p>
          )}
          {uploadError && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium text-red-400">
              {uploadError}
            </motion.p>
          )}
        </div>

        {/* Galería de fotos */}
      <motion.ul
        className="relative z-10 mt-8 grid grid-cols-2 gap-3 px-4 sm:gap-4"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } } }}
      >
        {gridItems.map((item) => {
          if (item.kind === "loading") {
            return (
              <motion.li
                key={item.id}
                layout
                variants={{ hidden: { opacity: 0, y: 16, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              >
                <div className="aspect-square w-full rounded-2xl border border-rose-700/45 bg-rose-950/40 flex items-center justify-center shadow-lg shadow-black/40 animate-pulse">
                  <Loader2 className="size-8 text-rose-400/80 animate-spin" />
                </div>
              </motion.li>
            );
          }

          return (
            <motion.li
              key={item.kind === "upload" ? item.id : item.src}
              layout
              variants={{ hidden: { opacity: 0, y: 16, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative group"
            >
              <button
                type="button"
                onClick={() => openAt(item)}
                aria-label={`Ampliar foto: ${item.caption}`}
                className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-rose-700/45 bg-rose-950/40 text-left shadow-lg shadow-black/40 outline-none ring-rose-300/0 transition-[transform,box-shadow,ring-color] duration-300 hover:z-[1] hover:-translate-y-0.5 hover:border-rose-300/50 hover:shadow-xl hover:shadow-rose-950/50 focus-visible:ring-2 focus-visible:ring-rose-200/90"
              >
                {item.kind === "static" ? (
                  <Image
                    src={item.src}
                    alt={item.caption}
                    fill
                    sizes="(max-width: 430px) 45vw, 200px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.caption}
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Heart className="size-10 text-rose-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]" fill="currentColor" strokeWidth={1} aria-hidden />
                </div>
                <p className="pointer-events-none absolute bottom-0 left-0 right-0 line-clamp-2 px-3 pb-3 text-[11px] font-medium leading-snug text-rose-50 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)] sm:text-xs">
                  {item.caption}
                </p>
              </button>

              {/* Botón lápiz — editar caption */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingId(item.kind === "upload" ? item.id : item.src);
                  setEditingCaption(item.caption);
                }}
                className="absolute left-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition opacity-0 group-hover:opacity-100 hover:bg-black/70"
                aria-label="Editar título"
              >
                <Pencil size={14} />
              </button>

              {/* Botón eliminar (solo fotos subidas) */}
              {item.kind === "upload" && (
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, item.id)}
                  className="absolute right-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-red-600/80"
                  aria-label="Eliminar foto"
                >
                  <X className="size-4" />
                </button>
              )}

              {/* Editor inline de caption */}
              {editingId === (item.kind === "upload" ? item.id : item.src) && (
                <div
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-2xl bg-black/75 px-3 backdrop-blur-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    autoFocus
                    value={editingCaption}
                    onChange={(e) => setEditingCaption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveCaption(item);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full rounded-lg border border-rose-400/50 bg-rose-950/80 px-3 py-1.5 text-center text-xs text-rose-50 outline-none placeholder:text-rose-300/50 focus:border-rose-300"
                    placeholder="Escribe un caption..."
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveCaption(item)}
                      className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white transition hover:bg-rose-500"
                      aria-label="Guardar"
                    >
                      ✓
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                      aria-label="Cancelar"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </motion.li>
          );
        })}
      </motion.ul>
      </>
      )}

      {/* Sección de videos */}
      {activeTab === "videos" && (
      <div className="relative z-10 mt-16 px-4">
        <header className="mb-6 text-center">
          <h2 className="font-[family-name:var(--font-playfair),Georgia,serif] text-2xl font-light tracking-tight text-rose-50 sm:text-3xl [text-shadow:0_2px_10px_rgba(0,0,0,0.8)]">
            Nuestros videos 🎥
          </h2>
        </header>

        <div className="flex flex-col items-center gap-4">
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            multiple
            className="sr-only"
            onChange={onVideosChange}
          />
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-gradient-to-r from-rose-900/80 to-rose-950/90 px-5 py-2.5 text-sm font-medium text-rose-50 shadow-lg shadow-black/30 [text-shadow:0_1px_4px_rgba(0,0,0,0.8)] transition hover:border-rose-300/50 hover:from-rose-800/90 hover:to-rose-900/95"
          >
            <Video className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
            Agregar video
          </motion.button>
          {uploadingVideoCount > 0 && (
            <p className="text-sm font-medium text-rose-300 animate-pulse">
              Subiendo {uploadingVideoCount} {uploadingVideoCount === 1 ? "video" : "videos"}...
            </p>
          )}
          {videoUploadError && (
            <p className="text-sm font-medium text-red-400">
              {videoUploadError}
            </p>
          )}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
          {/* Skeletons de carga */}
          {Array.from({ length: uploadingVideoCount }).map((_, i) => (
            <li key={`vid-loading-${i}`}>
              <div className="aspect-[4/5] w-full rounded-2xl border border-rose-700/45 bg-rose-950/40 flex items-center justify-center shadow-lg shadow-black/40 animate-pulse">
                <Loader2 className="size-8 text-rose-400/80 animate-spin" />
              </div>
            </li>
          ))}
          {/* Videos aprobados */}
          {uploadedVideos.map((vid) => (
            <li key={vid.id} className="relative group">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-rose-700/45 shadow-lg shadow-black/40">
                <video
                  src={vid.url}
                  controls
                  preload="metadata"
                  poster={vid.url
                    .replace("/upload/", "/upload/so_0/")
                    .replace(/\.[^/.]+$/, ".jpg")}
                  className="absolute inset-0 size-full object-cover"
                />
                <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm">
                  <Video className="size-3 text-rose-200" strokeWidth={1.5} />
                  <span className="text-[10px] font-semibold text-rose-100">Video</span>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => handleDeleteVideo(e, vid.id)}
                className="absolute right-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition opacity-0 group-hover:opacity-100 hover:bg-red-600/80"
                aria-label="Eliminar video"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
          {/* Estado vacío */}
          {uploadedVideos.length === 0 && uploadingVideoCount === 0 && (
            <li className="col-span-2">
              <p className="text-center text-sm text-rose-300/70 py-6">
                Aún no hay videos. ¡Agrega el primero! 🎬
              </p>
            </li>
          )}
        </ul>
      </div>
      )}

      {/* Lightbox de fotos */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          showCloseButton
          className={cn(
            "max-h-[92vh] max-w-[min(100vw-1rem,28rem)] gap-0 overflow-hidden border-rose-800/60 bg-[#1a0a0a] p-0 sm:max-w-lg",
            "data-[state=open]:animate-in data-[state=closed]:animate-out"
          )}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Foto {activeIndex + 1} de {n}</DialogTitle>
            <DialogDescription>{current?.caption}</DialogDescription>
          </DialogHeader>

          <div className="relative flex max-h-[78vh] min-h-[200px] w-full items-center justify-center bg-black/50">
            <AnimatePresence initial={false} mode="wait">
              {current && (
                <motion.div
                  key={current.kind === "upload" ? current.id : current.src}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-[min(62vh,420px)] w-full"
                >
                  {current.kind === "static" ? (
                    <Image
                      src={current.src}
                      alt={current.caption}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 480px"
                      priority={activeIndex === 0}
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.url}
                      alt={current.caption}
                      className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior"
              className="absolute left-1 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-rose-700/60 bg-[#1a0a0a]/95 text-rose-50 shadow-md backdrop-blur-sm transition hover:bg-rose-950/95"
            >
              <ChevronLeft className="size-6" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Foto siguiente"
              className="absolute right-1 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-rose-700/60 bg-[#1a0a0a]/95 text-rose-50 shadow-md backdrop-blur-sm transition hover:bg-rose-950/95"
            >
              <ChevronRight className="size-6" strokeWidth={1.5} />
            </button>
          </div>

          <div className="border-t border-rose-900/50 bg-[#140808] px-4 py-4">
            <p className="text-center font-[family-name:var(--font-playfair),Georgia,serif] text-base font-medium leading-relaxed text-rose-50 [text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
              {current?.caption}
            </p>
            <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-200/85 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">
              {activeIndex + 1} / {n}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import type { Timestamp } from "firebase/firestore";

/** Formatea segundos como `m:ss` (para reproductores de audio). */
export function formatDuration(seconds: number): string {
  if (!isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Formatea un Timestamp de Firestore como `12 abr 2026` (es-MX). */
export function formatDate(ts: Timestamp): string {
  return new Date(ts.seconds * 1000).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Formatea una fecha ISO como `lunes, 12 de abril de 2026` (es-MX). */
export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

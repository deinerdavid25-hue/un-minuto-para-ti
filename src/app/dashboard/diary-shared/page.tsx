"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { db, collection, getDocs } from "@/lib/firebase";

type SharedEntry = {
  id: string;
  text: string;
  date: string;
  sharedWithDeiner: boolean;
  createdAt: number;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DiarySharedPage() {
  const [entries, setEntries] = useState<SharedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDocs(collection(db, "diary_entries"))
      .then((snapshot) => {
        const all = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as SharedEntry));
        const shared = all
          .filter((e) => e.sharedWithDeiner === true)
          .sort((a, b) => b.createdAt - a.createdAt);
        setEntries(shared);
      })
      .catch((err) => {
        console.error("Error cargando cartas compartidas:", err);
        setError("No se pudieron cargar las cartas. Revisa tu conexion e intentalo de nuevo.");
      })
      .finally(() => setLoading(false));
  }, []);

  const entryCount = loading
    ? "—"
    : `${entries.length} ${entries.length === 1 ? "carta" : "cartas"}`;

  return (
    <>
      {/* Fade-in keyframe animation */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.4s ease forwards;
          opacity: 0;
        }
      `}</style>

      <div className="min-h-dvh bg-white pb-32">
        {/* Sticky header */}
        <header className="sticky top-0 z-20 border-b border-rose-100 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <Heart size={16} className="text-rose-300" strokeWidth={1.25} />
            <h1 className="font-serif text-xl text-rose-900">Cartas de Rosa</h1>
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <p className="text-xs uppercase tracking-widest text-rose-300">
              Solo para ti
            </p>
            <span className="text-xs text-gray-400">{entryCount}</span>
          </div>
        </header>

        <div className="mx-auto max-w-lg px-5 pt-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-400" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Heart size={36} className="mb-4 text-rose-200" strokeWidth={1} />
              <p className="max-w-xs text-center text-sm text-rose-400">{error}</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Heart size={36} className="mb-4 text-rose-200" strokeWidth={1} />
              <p className="text-sm text-rose-300">
                Aun no hay cartas compartidas
              </p>
            </div>
          ) : (
            <div className="flex flex-col">
              {entries.map((entry, i) => (
                <div key={entry.id}>
                  <div
                    className="animate-fade-in-up rounded-xl border border-rose-50 bg-white p-4 shadow-sm"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <p className="text-xs capitalize tracking-wide text-gray-400">
                      {formatDate(entry.date)}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                      {entry.text}
                    </p>
                  </div>
                  {i < entries.length - 1 && (
                    <hr className="my-3 border-rose-100" />
                  )}
                </div>
              ))}

              {/* Pull-to-refresh hint */}
              <p className="py-4 text-center text-xs text-gray-300">
                Las entradas se cargan al abrir la pagina
              </p>
            </div>
          )}

          {/* Show hint even on empty state */}
          {!loading && entries.length === 0 && (
            <p className="pt-4 text-center text-xs text-gray-300">
              Las entradas se cargan al abrir la pagina
            </p>
          )}
        </div>
      </div>
    </>
  );
}

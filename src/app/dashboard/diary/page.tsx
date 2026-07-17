"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Lock, Trash2, Send, Check, Eye, EyeOff, KeyRound, Plus, X,
} from "lucide-react";
import {
  db, collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, setDoc, getDoc, query, orderBy,
} from "@/lib/firebase";

type DiaryEntry = {
  id: string;
  text: string;
  date: string;
  sharedWithDeiner: boolean;
  createdAt: number;
};

const DEFAULT_PIN_HASH = btoa("rosa123");

async function getPinHash(): Promise<string> {
  const snap = await getDoc(doc(db, "diary_config", "pin"));
  if (snap.exists()) return snap.data().pinHash as string;
  return DEFAULT_PIN_HASH;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DiaryPage() {
  // Auth
  const [diaryAuth, setDiaryAuth] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [showPin, setShowPin] = useState(false);

  // Entries
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [newText, setNewText] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [entriesError, setEntriesError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Change PIN modal
  const [showChangePin, setShowChangePin] = useState(false);
  const [changePinStep, setChangePinStep] = useState<"current" | "new" | "confirm">("current");
  const [changePinInput, setChangePinInput] = useState("");
  const [newPinValue, setNewPinValue] = useState("");
  const [changePinError, setChangePinError] = useState("");
  const [changePinSuccess, setChangePinSuccess] = useState(false);
  const [showChangePinInput, setShowChangePinInput] = useState(false);

  // Forgot password
  const [showForgot, setShowForgot] = useState(false);

  // Refs
  const entriesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!diaryAuth) return;
    setLoadingEntries(true);
    setEntriesError(null);
    const q = query(collection(db, "diary_entries"), orderBy("createdAt", "desc"));
    getDocs(q)
      .then((snap) => {
        setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DiaryEntry)));
      })
      .catch((err) => {
        console.error("Error cargando entradas del diario:", err);
        setEntriesError("No se pudieron cargar tus entradas. Intentalo de nuevo.");
      })
      .finally(() => setLoadingEntries(false));
  }, [diaryAuth]);

  const handleLogin = async () => {
    setPinError(false);
    setActionError(null);
    try {
      const hash = await getPinHash();
      if (btoa(pinInput) === hash) {
        setDiaryAuth(true);
      } else {
        setPinError(true);
      }
    } catch (err) {
      console.error("Error verificando la contrasena:", err);
      setActionError("No se pudo verificar la contrasena. Revisa tu conexion.");
    }
  };

  const handleSaveEntry = async () => {
    if (!newText.trim()) return;
    setSaving(true);
    setActionError(null);
    const text = newText.trim();
    const now = new Date();
    try {
      const docRef = await addDoc(collection(db, "diary_entries"), {
        text,
        date: now.toISOString(),
        sharedWithDeiner: false,
        createdAt: now.getTime(),
      });
      const newEntry: DiaryEntry = {
        id: docRef.id,
        text,
        date: now.toISOString(),
        sharedWithDeiner: false,
        createdAt: now.getTime(),
      };
      setEntries((prev) => [newEntry, ...prev]);
      setNewText("");
      // Scroll to entries list top where new entry appears
      setTimeout(() => {
        entriesRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error("Error guardando la entrada:", err);
      setActionError("No se pudo guardar la entrada. Intentalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleShare = async (entry: DiaryEntry) => {
    setActionError(null);
    try {
      await updateDoc(doc(db, "diary_entries", entry.id), {
        sharedWithDeiner: !entry.sharedWithDeiner,
      });
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entry.id ? { ...e, sharedWithDeiner: !e.sharedWithDeiner } : e
        )
      );
    } catch (err) {
      console.error("Error al compartir la entrada:", err);
      setActionError("No se pudo actualizar el estado de compartido. Intentalo de nuevo.");
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setActionError(null);
    try {
      await deleteDoc(doc(db, "diary_entries", id));
      setEntries((prev) => prev.filter((e) => e.id !== id));
      setPendingDeleteId(null);
    } catch (err) {
      console.error("Error al eliminar la entrada:", err);
      setActionError("No se pudo eliminar la entrada. Intentalo de nuevo.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleTrashClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (pendingDeleteId === id) {
      handleDelete(id);
    } else {
      setPendingDeleteId(id);
    }
  };

  const openChangePin = () => {
    setShowChangePin(true);
    setChangePinStep("current");
    setChangePinInput("");
    setNewPinValue("");
    setChangePinError("");
    setChangePinSuccess(false);
    setShowChangePinInput(false);
  };

  const handleChangePinNext = async () => {
    setChangePinError("");
    try {
      if (changePinStep === "current") {
        const hash = await getPinHash();
        if (btoa(changePinInput) !== hash) {
          setChangePinError("Contrasena incorrecta.");
          return;
        }
        setChangePinStep("new");
        setChangePinInput("");
      } else if (changePinStep === "new") {
        if (changePinInput.length < 4) {
          setChangePinError("Minimo 4 caracteres.");
          return;
        }
        setNewPinValue(changePinInput);
        setChangePinStep("confirm");
        setChangePinInput("");
      } else if (changePinStep === "confirm") {
        if (changePinInput !== newPinValue) {
          setChangePinError("Las contrasenas no coinciden.");
          return;
        }
        await setDoc(doc(db, "diary_config", "pin"), { pinHash: btoa(newPinValue) });
        setChangePinSuccess(true);
        setTimeout(() => setShowChangePin(false), 1800);
      }
    } catch (err) {
      console.error("Error al cambiar la contrasena:", err);
      setChangePinError("Ocurrio un error. Revisa tu conexion e intentalo de nuevo.");
    }
  };

  // ── LOGIN SCREEN ─────────────────────────────────────────────────────────────
  if (!diaryAuth) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-rose-50 px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-xs"
        >
          <div className="mb-8 text-center">
            <BookOpen size={28} className="mx-auto mb-4 text-rose-300" strokeWidth={1.25} />
            <h1 className="font-serif text-2xl text-rose-900">Mi diario</h1>
            <p className="mt-1 text-xs uppercase tracking-widest text-rose-300">
              Solo para Rosa
            </p>
          </div>

          <div className="rounded-xl border border-rose-100 bg-white p-6 shadow-sm">
            <label className="mb-1.5 block text-xs text-rose-400">Contrasena</label>
            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Tu contrasena secreta"
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2.5 pr-9 text-sm text-rose-900 outline-none placeholder:text-rose-300 focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-rose-300 transition hover:text-rose-400"
                aria-label={showPin ? "Ocultar" : "Mostrar"}
              >
                {showPin ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {pinError && (
              <p className="mt-2 text-sm text-rose-400">
                Contrasena incorrecta. Intentalo de nuevo.
              </p>
            )}
            {actionError && (
              <p className="mt-2 text-sm text-rose-400">{actionError}</p>
            )}
            <button
              type="button"
              onClick={handleLogin}
              className="mt-4 w-full rounded-lg border border-rose-400 bg-transparent py-2.5 text-sm text-rose-500 transition hover:bg-rose-50"
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setShowForgot((v) => !v)}
              className="mt-3 w-full text-center text-xs text-rose-300 transition hover:text-rose-400"
            >
              Olvide mi contrasena
            </button>
            <AnimatePresence>
              {showForgot && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 overflow-hidden text-xs leading-relaxed text-rose-300"
                >
                  Pidele a Deiner que restablezca tu contrasena. La contrasena
                  por defecto es{" "}
                  <span className="font-medium text-rose-400">rosa123</span>.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── MAIN DIARY VIEW ──────────────────────────────────────────────────────────
  return (
    // Click on page resets pending delete
    <div
      className="min-h-dvh bg-white pb-32"
      onClick={() => setPendingDeleteId(null)}
    >
      {/* Sticky header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rose-100 bg-white px-5 py-3">
        <h1 className="font-serif text-xl text-rose-900">Mi diario</h1>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); openChangePin(); }}
          className="flex items-center gap-1 text-xs text-rose-400 transition hover:text-rose-600"
        >
          <KeyRound size={13} strokeWidth={1.5} />
          Contrasena
        </button>
      </header>

      <div className="mx-auto max-w-lg px-5 pt-6">
        {/* New entry */}
        <div className="mb-6 rounded-xl bg-rose-50 p-4 shadow-sm">
          <label className="mb-2 flex items-center gap-1.5 text-xs text-rose-400">
            <Plus size={13} strokeWidth={1.5} />
            Nueva entrada
          </label>
          <textarea
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Escribe tu dia aqui..."
            rows={4}
            className="w-full resize-none rounded-lg border border-rose-100 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none placeholder:text-rose-200 focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
          />
          {/* Character counter */}
          <p className="mt-1 text-right text-xs text-gray-400">
            {newText.length} {newText.length === 1 ? "caracter" : "caracteres"}
          </p>
          <button
            type="button"
            disabled={saving || !newText.trim()}
            onClick={handleSaveEntry}
            className="mt-2 w-full rounded-lg bg-rose-400 py-2 text-sm text-white transition hover:bg-rose-500 disabled:opacity-40"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
          {actionError && (
            <p className="mt-2 text-center text-xs text-rose-400">{actionError}</p>
          )}
        </div>

        {/* Entries */}
        <div ref={entriesRef}>
          {loadingEntries ? (
            <div className="flex justify-center py-16">
              <div className="size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-400" />
            </div>
          ) : entriesError ? (
            <div className="py-12 text-center">
              <BookOpen size={32} className="mx-auto mb-3 text-rose-200" strokeWidth={1.25} />
              <p className="text-sm text-rose-400">{entriesError}</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center">
              <BookOpen size={32} className="mx-auto mb-3 text-rose-200" strokeWidth={1.25} />
              <p className="text-sm text-rose-300">Todavia no hay entradas</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {entries.map((entry) => {
                const isPending = pendingDeleteId === entry.id;
                const isDeleting = deletingId === entry.id;
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-rose-50 bg-white p-4 shadow-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Date row + delete */}
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs capitalize tracking-wide text-gray-400">
                        {formatDate(entry.date)}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {isPending && (
                          <span className="text-xs text-rose-400">
                            Eliminar?
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleTrashClick(e, entry.id)}
                          disabled={isDeleting}
                          className={`shrink-0 transition ${
                            isPending
                              ? "text-rose-400"
                              : "text-gray-300 hover:text-rose-400"
                          }`}
                          aria-label={isPending ? "Confirmar eliminacion" : "Eliminar entrada"}
                        >
                          {isDeleting ? (
                            <div className="size-3.5 animate-spin rounded-full border border-rose-300 border-t-transparent" />
                          ) : (
                            <Trash2 size={14} strokeWidth={isPending ? 2 : 1.5} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Entry text */}
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                      {entry.text}
                    </p>

                    {/* Share action */}
                    <div className="mt-3 border-t border-rose-50 pt-3">
                      {entry.sharedWithDeiner ? (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Check size={13} strokeWidth={1.5} />
                          Compartido
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleShare(entry)}
                          className="flex items-center gap-1 text-xs text-rose-400 transition hover:text-rose-600"
                        >
                          <Send size={13} strokeWidth={1.5} />
                          Compartir con Deiner
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Change PIN modal */}
      <AnimatePresence>
        {showChangePin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-6 backdrop-blur-sm"
            onClick={() => setShowChangePin(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-xl border border-rose-100 bg-white p-5 shadow-lg"
            >
              {changePinSuccess ? (
                <div className="py-6 text-center">
                  <Check size={20} className="mx-auto mb-2 text-rose-400" />
                  <p className="text-sm text-rose-600">Contrasena actualizada</p>
                </div>
              ) : (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Lock size={14} className="text-rose-300" strokeWidth={1.5} />
                      <h2 className="text-sm font-medium text-rose-800">
                        {changePinStep === "current" && "Contrasena actual"}
                        {changePinStep === "new" && "Nueva contrasena"}
                        {changePinStep === "confirm" && "Confirmar"}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChangePin(false)}
                      className="text-rose-200 transition hover:text-rose-400"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showChangePinInput ? "text" : "password"}
                      value={changePinInput}
                      onChange={(e) => setChangePinInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleChangePinNext()}
                      autoFocus
                      placeholder={
                        changePinStep === "current"
                          ? "Tu contrasena actual"
                          : changePinStep === "new"
                          ? "Minimo 4 caracteres"
                          : "Repite la nueva contrasena"
                      }
                      className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2.5 pr-9 text-sm text-rose-900 outline-none placeholder:text-rose-300 focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowChangePinInput((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-rose-300 transition hover:text-rose-400"
                    >
                      {showChangePinInput ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {changePinError && (
                    <p className="mt-2 text-xs text-rose-400">{changePinError}</p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowChangePin(false)}
                      className="flex-1 rounded-lg border border-rose-200 py-2 text-sm text-rose-400 transition hover:bg-rose-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleChangePinNext}
                      className="flex-1 rounded-lg bg-rose-400 py-2 text-sm text-white transition hover:bg-rose-500"
                    >
                      {changePinStep === "confirm" ? "Guardar" : "Continuar"}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

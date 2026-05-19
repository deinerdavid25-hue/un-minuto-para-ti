"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Check, X } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Wish {
  id: string
  title: string
  description?: string
  done: boolean
}

const initialWishes: Wish[] = [
  { id: "1", title: "Ir a París juntos", description: "Caminar bajo la torre al atardecer", done: false },
  { id: "2", title: "Ver el mar por primera vez", description: "Solo tú, yo y las olas", done: true },
  { id: "3", title: "Tener un perrito", description: "Pequeño, dormilón y nuestro", done: false },
  { id: "4", title: "Cocinar juntos en casa", description: "Tu receta favorita", done: true },
  { id: "5", title: "Viajar en avión", description: "Hacia cualquier destino contigo", done: false },
  { id: "6", title: "Dormir bajo las estrellas", description: "Sin reloj, sin prisas", done: false },
]

type Filter = "all" | "pending" | "done"

export default function WishesPage() {
  const [wishes, setWishes] = useState<Wish[]>(initialWishes)
  const [filter, setFilter] = useState<Filter>("all")
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newDesc, setNewDesc] = useState("")

  useEffect(() => {
    try {
      const stored = localStorage.getItem("wishes")
      if (stored) {
        setWishes(JSON.parse(stored))
      }
    } catch (e) {
      console.error("Error reading wishes from localStorage", e)
    }
  }, [])

  const saveWishes = useCallback((newWishes: Wish[]) => {
    setWishes(newWishes)
    try {
      localStorage.setItem("wishes", JSON.stringify(newWishes))
    } catch (e) {
      console.error("Error saving wishes to localStorage", e)
    }
  }, [])

  const toggle = (id: string) => {
    saveWishes(wishes.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    saveWishes(wishes.filter((w) => w.id !== id))
  }

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const newWish: Wish = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `wish-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      done: false,
    }

    saveWishes([newWish, ...wishes])
    setIsDialogOpen(false)
    setNewTitle("")
    setNewDesc("")
  }

  const filtered = wishes.filter((w) =>
    filter === "all" ? true : filter === "done" ? w.done : !w.done,
  )

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "pending", label: "Pendientes" },
    { key: "done", label: "Cumplidos" },
  ]

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Lista"
        title="Nuestros Sueños"
        subtitle="Cosas por hacer, juntos."
      />

      <div className="mb-6 flex items-center gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition-all",
              filter === f.key
                ? "border-rose bg-rose text-white"
                : "border-border bg-card text-muted-foreground hover:border-rose/40 hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="space-y-2 pb-8">
        <AnimatePresence mode="popLayout">
          {filtered.map((wish, i) => (
            <motion.li
              key={wish.id}
              layout
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                onClick={() => toggle(wish.id)}
                className={cn(
                  "group relative flex w-full items-start gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition-all hover:border-rose/30",
                  wish.done && "opacity-60",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    wish.done ? "border-rose bg-rose" : "border-border bg-background",
                  )}
                >
                  {wish.done && <Check className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />}
                </span>
                <div className="min-w-0 flex-1 pr-6">
                  <p
                    className={cn(
                      "font-medium text-foreground",
                      wish.done && "line-through",
                    )}
                  >
                    {wish.title}
                  </p>
                  {wish.description ? (
                    <p className="mt-1 text-xs text-muted-foreground text-pretty">
                      {wish.description}
                    </p>
                  ) : null}
                </div>
                <div
                  role="button"
                  aria-label="Eliminar sueño"
                  tabIndex={0}
                  onClick={(e) => handleDelete(e as any, wish.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleDelete(e as any, wish.id)
                    }
                  }}
                  className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-transparent text-muted-foreground/40 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:text-muted-foreground"
                >
                  <X className="size-4" strokeWidth={2} />
                </div>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <button
        type="button"
        aria-label="Agregar sueño"
        onClick={() => setIsDialogOpen(true)}
        className="fixed bottom-32 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-rose text-white shadow-lg shadow-rose/40 transition-all hover:scale-105 hover:bg-rose/90 active:scale-95"
      >
        <Plus className="h-6 w-6" strokeWidth={2} />
      </button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-sm rounded-2xl border-border bg-background p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-playfair),Georgia,serif] text-xl font-medium text-foreground">
              Agregar sueño
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Añade un nuevo sueño para cumplir juntos.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddWish} className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="wish-title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Título <span className="text-rose">*</span>
              </label>
              <input
                id="wish-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Viajar a Japón"
                className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground placeholder-muted-foreground outline-none transition focus:border-rose focus:ring-1 focus:ring-rose"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="wish-desc" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Descripción
              </label>
              <textarea
                id="wish-desc"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Unos días en Kyoto..."
                rows={3}
                className="resize-none rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground placeholder-muted-foreground outline-none transition focus:border-rose focus:ring-1 focus:ring-rose"
              />
            </div>

            <div className="mt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="rounded-full bg-rose px-5 py-2 text-sm font-medium text-white shadow-md transition hover:opacity-90 disabled:opacity-50"
              >
                Guardar
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  )
}

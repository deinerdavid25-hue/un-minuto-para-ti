"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, Check } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"
import { cn } from "@/lib/utils"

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

  const toggle = (id: string) =>
    setWishes((w) => w.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))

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

      <ul className="space-y-2">
        {filtered.map((wish, i) => (
          <motion.li
            key={wish.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <button
              type="button"
              onClick={() => toggle(wish.id)}
              className={cn(
                "flex w-full items-start gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition-all hover:border-rose/30",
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
              <div className="min-w-0 flex-1">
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
            </button>
          </motion.li>
        ))}
      </ul>

      <button
        type="button"
        aria-label="Agregar sueño"
        className="fixed bottom-32 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-rose text-white shadow-md transition-all hover:scale-105 active:scale-95"
      >
        <Plus className="h-5 w-5" strokeWidth={1.75} />
      </button>
    </PageTransition>
  )
}

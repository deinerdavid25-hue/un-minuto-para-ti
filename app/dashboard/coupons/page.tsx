"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Check } from "lucide-react"
import confetti from "canvas-confetti"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"
import { cn } from "@/lib/utils"

interface Coupon {
  id: string
  title: string
  subtitle: string
}

const coupons: Coupon[] = [
  { id: "1", title: "Un masaje de 30 minutos", subtitle: "Válido cuando quieras" },
  { id: "2", title: "Desayuno en cama", subtitle: "Servido con amor" },
  { id: "3", title: "Noche de película a tu elección", subtitle: "Tú eliges, yo preparo" },
  { id: "4", title: "Bailar juntos una canción", subtitle: "En cualquier lugar" },
  { id: "5", title: "Una llamada sorpresa de 2 horas", subtitle: "Solo para escucharte" },
  { id: "6", title: "Una carta escrita a mano", subtitle: "Entregada en persona" },
]

const STORAGE_KEY = "para-rosa.coupons"
const DAY_MS = 24 * 60 * 60 * 1000

type Used = Record<string, number>

export default function CouponsPage() {
  const [used, setUsed] = useState<Used>({})
  const [lastUsedAt, setLastUsedAt] = useState<number>(0)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { used: Used; lastUsedAt: number }
        setUsed(parsed.used || {})
        setLastUsedAt(parsed.lastUsedAt || 0)
      }
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ used, lastUsedAt }))
  }, [used, lastUsedAt, hydrated])

  const now = Date.now()
  const onCooldown = now - lastUsedAt < DAY_MS

  const useCoupon = (id: string) => {
    if (used[id] || onCooldown) return
    const ts = Date.now()
    setUsed((u) => ({ ...u, [id]: ts }))
    setLastUsedAt(ts)
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 },
      colors: ["#ffb7c5", "#d4af37", "#e11d48"],
      scalar: 0.8,
    })
  }

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Beneficios"
        title="Cupones de Amor"
        subtitle="Un cupón por día. Úsalo cuando quieras."
      />

      <div className="space-y-3">
        {coupons.map((coupon, i) => {
          const isUsed = !!used[coupon.id]
          const disabled = isUsed || onCooldown
          return (
            <motion.article
              key={coupon.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className={cn(
                "relative flex items-center gap-5 overflow-hidden rounded-2xl border border-border bg-card p-5 pl-6 shadow-sm transition-opacity",
                isUsed && "opacity-70",
              )}
            >
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 h-full w-1 bg-rose"
              />

              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                  Cupón de amor
                </p>
                <h3 className="mt-1.5 font-serif text-xl font-normal text-foreground text-balance">
                  {coupon.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {coupon.subtitle}
                </p>
              </div>

              {isUsed ? (
                <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-50">
                    <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.5} />
                  </span>
                  <span>Usado hoy</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => useCoupon(coupon.id)}
                  disabled={disabled}
                  className={cn(
                    "shrink-0 rounded-full border px-5 py-2 text-xs font-medium transition-all",
                    disabled
                      ? "border-border bg-background text-muted-foreground cursor-not-allowed"
                      : "border-rose text-rose hover:bg-rose hover:text-white",
                  )}
                >
                  Usar
                </button>
              )}
            </motion.article>
          )
        })}
      </div>

      {onCooldown ? (
        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Vuelve mañana por otro cupón
        </p>
      ) : null}
    </PageTransition>
  )
}

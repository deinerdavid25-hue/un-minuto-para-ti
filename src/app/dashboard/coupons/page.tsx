"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Check, Plus, X } from "lucide-react"
import confetti from "canvas-confetti"
import * as Dialog from "@radix-ui/react-dialog"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"
import { cn } from "@/lib/utils"
import { getSession } from "@/lib/auth"
import { db } from "@/lib/firebase"
import { collection, onSnapshot, addDoc, updateDoc, doc } from "firebase/firestore"

interface Coupon {
  id: string
  title: string
  subtitle: string
  createdBy: "deinerdeurbay" | "rosadesierra"
  claimedBy: string | null
  claimedAt: number | null
}

const INITIAL_COUPONS = [
  { title: "Un masaje de 30 minutos", subtitle: "Válido cuando quieras", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
  { title: "Desayuno en cama", subtitle: "Servido con amor", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
  { title: "Noche de película a tu elección", subtitle: "Tú eliges, yo preparo", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
  { title: "Bailar juntos una canción", subtitle: "En cualquier lugar", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
  { title: "Una llamada sorpresa de 2 horas", subtitle: "Solo para escucharte", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
  { title: "Una carta escrita a mano", subtitle: "Entregada en persona", createdBy: "deinerdeurbay", claimedBy: null, claimedAt: null },
]

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [currentUser, setCurrentUser] = useState<"deinerdeurbay" | "rosadesierra" | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newSubtitle, setNewSubtitle] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const session = getSession()
    if (session) {
      setCurrentUser(session.user)
    }
  }, [])

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "coupons"),
      async (snapshot) => {
        setError(null)
        if (snapshot.empty) {
          // Seed initial coupons
          try {
            const col = collection(db, "coupons")
            for (const c of INITIAL_COUPONS) {
              await addDoc(col, c)
            }
          } catch (err) {
            console.error("Error al inicializar los cupones:", err)
            setError("No se pudieron cargar los cupones. Intentalo de nuevo.")
          }
        } else {
          const fetched = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Coupon))
          setCoupons(fetched)
        }
      },
      (err) => {
        console.error("Error al escuchar los cupones:", err)
        setError("No se pudieron cargar los cupones. Intentalo de nuevo.")
      }
    )
    return () => unsubscribe()
  }, [])

  const getDailyCoupon = (all: Coupon[]) => {
    const available = all.filter(c => !c.claimedBy)
    if (available.length === 0) return null
    const today = new Date()
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
    return available[seed % available.length]
  }

  const dailyCoupon = getDailyCoupon(coupons)

  const handleClaim = async () => {
    if (!dailyCoupon || !currentUser) return
    setError(null)
    try {
      const docRef = doc(db, "coupons", dailyCoupon.id)
      await updateDoc(docRef, {
        claimedBy: currentUser,
        claimedAt: Date.now()
      })
    } catch (err) {
      console.error("Error al reclamar el cupon:", err)
      setError("No se pudo reclamar el cupon. Intentalo de nuevo.")
      return
    }

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 },
      colors: ["#ffb7c5", "#d4af37", "#e11d48"],
      scalar: 0.8,
    })

    const phone = currentUser === "rosadesierra" ? "573148187029" : "573042474757"
    const name = currentUser === "rosadesierra" ? "Deiner" : "Rosa"
    const message = `Hola ${name}, quiero reclamar mi cupon: "${dailyCoupon.title}"`
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank")
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser || !newTitle.trim()) return
    setIsSubmitting(true)
    setError(null)
    try {
      await addDoc(collection(db, "coupons"), {
        title: newTitle.trim(),
        subtitle: newSubtitle.trim(),
        createdBy: currentUser,
        claimedBy: null,
        claimedAt: null
      })
      setNewTitle("")
      setNewSubtitle("")
      setIsAddOpen(false)
    } catch (err) {
      console.error("Error al agregar el cupon:", err)
      setError("No se pudo agregar el cupon. Intentalo de nuevo.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatUsedTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("es-CO", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  }

  const claimedDailyCoupon = coupons.find(c => {
    if (!c.claimedAt) return false
    const d = new Date(c.claimedAt)
    const today = new Date()
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
  })

  const displayedCoupon = claimedDailyCoupon || dailyCoupon

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Beneficios"
        title="Cupones de Amor"
        subtitle="Un cupón por día. Úsalo cuando quieras."
      />

      <div className="mt-8 flex flex-col items-center justify-center px-4">
        {error && (
          <p className="mb-6 max-w-sm rounded-xl border border-rose/30 bg-rose/5 px-4 py-3 text-center text-sm text-rose">
            {error}
          </p>
        )}
        {!displayedCoupon ? (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            No hay cupones disponibles. ¡Agrega uno!
          </p>
        ) : (
          <motion.article
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className={cn(
              "relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card p-8 text-center shadow-lg transition-opacity",
              displayedCoupon.claimedBy && "opacity-80"
            )}
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 h-1 w-full bg-rose"
            />

            <div className="mx-auto mb-6 inline-flex rounded-full border border-border bg-background px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              Cupón del día 🎁
            </div>

            <h3 className="mb-3 font-serif text-3xl font-medium text-foreground text-balance leading-tight">
              {displayedCoupon.title}
            </h3>
            
            {displayedCoupon.subtitle && (
              <p className="mb-8 text-sm text-muted-foreground text-balance">
                {displayedCoupon.subtitle}
              </p>
            )}

            {displayedCoupon.claimedBy ? (
              <div className="mt-4 flex flex-col items-center justify-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-50/10">
                  <Check className="h-6 w-6 text-emerald-500" strokeWidth={2.5} />
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  Reclamado a las {formatUsedTime(displayedCoupon.claimedAt!)}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleClaim}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-rose bg-rose px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-rose/90 focus:outline-none focus:ring-2 focus:ring-rose focus:ring-offset-2 focus:ring-offset-background"
              >
                Reclamar este cupón 💌
              </button>
            )}
          </motion.article>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Mañana habrá un nuevo cupón para ti 💌
        </p>
      </div>

      <Dialog.Root open={isAddOpen} onOpenChange={setIsAddOpen}>
        <Dialog.Trigger asChild>
          <button
            type="button"
            className="fixed bottom-[160px] right-4 z-[45] flex h-14 w-14 items-center justify-center rounded-full bg-rose text-white shadow-lg shadow-rose/40 transition-transform hover:scale-105 active:scale-95"
            aria-label="Agregar cupón"
          >
            <Plus className="h-6 w-6" strokeWidth={2.5} />
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-[90vw] sm:max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 rounded-2xl border border-border bg-card p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
            <div className="flex items-center justify-between">
              <Dialog.Title className="font-serif text-xl font-medium text-foreground">
                Nuevo cupón sorpresa
              </Dialog.Title>
              <Dialog.Close className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                <X className="h-5 w-5" />
                <span className="sr-only">Cerrar</span>
              </Dialog.Close>
            </div>
            <Dialog.Description className="text-sm text-muted-foreground">
              Tu cupón será una sorpresa para el otro 🎁
            </Dialog.Description>
            <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="title" className="text-xs font-medium text-foreground">
                  Título
                </label>
                <input
                  id="title"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                  placeholder="Ej. Un desayuno en la cama"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="subtitle" className="text-xs font-medium text-foreground">
                  Subtítulo (Opcional)
                </label>
                <input
                  id="subtitle"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                  placeholder="Ej. Servido con mucho amor"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full rounded-full bg-rose py-2.5 text-sm font-medium text-white transition-all hover:bg-rose/90 disabled:opacity-50"
              >
                {isSubmitting ? "Guardando..." : "Guardar cupón"}
              </button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </PageTransition>
  )
}


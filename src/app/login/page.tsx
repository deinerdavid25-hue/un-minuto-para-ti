"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { hasActiveSession, setSession } from "@/lib/session"

const DEINER_PASSWORD = "deiner2025" // Contraseña de Deiner
const ROSA_PASSWORD = "02-11-2025_10:17" // Contraseña de Rosa

export default function LoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (hasActiveSession()) {
      router.replace("/dashboard")
    }
  }, [router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (password === DEINER_PASSWORD) {
      setSession("deinerdeurbay")
      router.replace("/dashboard")
      return
    }
    if (password === ROSA_PASSWORD) {
      setSession("rosadesierra")
      router.replace("/dashboard")
      return
    }
    setError("Contraseña incorrecta")
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background p-6">
      <div className="pointer-events-none absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="petal absolute"
            style={{
              left: `${(i * 8.3) % 100}%`,
              animationDuration: `${15 + i}s`,
              animationDelay: `${i * 0.5}s`,
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--rose-soft)"
              strokeWidth="1"
              aria-hidden
            >
              <path d="M12 2C12 2 15 8 18 11C21 14 20 18 16 20C12 22 8 22 4 20C0 18 -1 14 2 11C5 8 12 2 12 2Z" />
            </svg>
          </div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-card p-10 shadow-sm"
      >
        <div className="mb-8 text-center">
          <span className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
            Área privada · Para Rosa
          </span>
          <h1 className="font-serif text-4xl font-normal text-foreground">Bienvenida</h1>
          <p className="mt-2 text-sm text-muted-foreground">Introduce la contraseña para continuar.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="sr-only" htmlFor="login-password">
            Contraseña
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-full border border-input bg-background px-5 py-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
            required
          />

          {error ? (
            <p className="text-center text-[12px] text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-2 w-full rounded-full bg-rose py-3 font-medium text-white transition-all hover:bg-rose/90 active:scale-[0.98]"
          >
            Entrar
          </button>
        </form>

        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Solo para nosotros dos</p>
        </div>
      </motion.div>
    </div>
  )
}

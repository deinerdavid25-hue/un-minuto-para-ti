"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { PetalsBackground } from "@/components/decorations/PetalsBackground"

export default function HeroPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-background">
      <PetalsBackground />

      <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground"
        >
          Una carta de amor &middot; 12.05.2026
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-8 font-serif text-6xl font-light leading-[1.05] text-foreground sm:text-7xl md:text-8xl"
        >
          Para Rosa
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-10 h-px w-12 bg-rose"
        />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-10 text-base text-muted-foreground sm:text-lg"
        >
          Hoy cumples 19 años
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="mt-8 inline-flex items-center rounded-full border border-gold/40 bg-white/60 px-5 py-2 backdrop-blur-sm"
        >
          <span className="gold-shimmer text-xs uppercase tracking-[0.24em] font-medium">
            Feliz cumpleaños, mi amor
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="mt-14"
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-rose px-10 py-3.5 text-sm font-medium tracking-wide text-white shadow-sm transition-all hover:scale-[1.02] hover:bg-rose/90 active:scale-[0.98]"
          >
            Entrar
          </Link>
        </motion.div>
      </div>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="absolute inset-x-0 bottom-6 z-10 text-center text-[10px] uppercase tracking-[0.28em] text-muted-foreground"
      >
        Hecho con amor &middot; Deiner
      </motion.footer>
    </main>
  )
}

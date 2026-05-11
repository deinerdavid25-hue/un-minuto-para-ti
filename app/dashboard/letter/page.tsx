"use client"

import { motion } from "framer-motion"
import { PageHeader } from "@/components/layout/PageHeader"

export default function LetterPage() {
  return (
    <div>
      <PageHeader eyebrow="Solo para ti" title="Carta Secreta" />

      <motion.article
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mx-auto max-w-prose rounded-2xl border border-border bg-card p-10 shadow-sm sm:p-14"
      >
        <div className="flex items-center justify-between">
          <div className="h-px w-16 bg-gold" />
          <time
            dateTime="2026-05-12"
            className="font-serif text-xs italic text-muted-foreground"
          >
            12 de Mayo, 2026
          </time>
        </div>

        <div className="mt-10 space-y-6 font-serif text-lg italic leading-[1.85] text-foreground sm:text-xl">
          <p>Rosa,</p>
          <p>
            Hoy cumples 19 años y quiero que sepas que cada día contigo es el
            mejor de mi vida. Construí este lugar solo para ti, para que cuando
            me extrañes puedas venir aquí y sentir que estoy cerca.
          </p>
          <p>
            Te amo más de lo que las palabras pueden decir.
          </p>
          <p className="pt-4">
            Con todo mi amor,
            <br />
            Deiner
          </p>
        </div>

        <div className="mt-12 flex items-center justify-end gap-4">
          <div className="h-px w-16 bg-gold" />
          <span className="font-serif text-2xl italic text-foreground">D.</span>
        </div>
      </motion.article>

      <p className="mt-8 text-center text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
        Una carta para guardar
      </p>
    </div>
  )
}

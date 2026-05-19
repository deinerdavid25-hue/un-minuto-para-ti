"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"
import { Lock, Heart } from "lucide-react"

interface Letter {
  id: string
  targetDate: Date
  badge: string
  headerDate: string
  content: string
}

const letters: Letter[] = [
  {
    id: "birthday",
    targetDate: new Date(2026, 4, 12), // 12 de mayo 2026
    badge: "12 de mayo · Cumpleaños 🎂",
    headerDate: "12 de Mayo, 2026",
    content: `Rosa,\n\nHoy cumples 19 años y quiero que sepas que cada día contigo es el mejor de mi vida. Construí este lugar solo para ti, para que cuando me extrañes puedas venir aquí y sentir que estoy cerca.\n\nEstos últimos días no han sido fáciles para nosotros, hemos tenido nuestras diferencias, pero hoy quiero que sea un día especial para ti. Aunque no es mucho lo que puedo brindarte, quiero que sepas que lo hice con todo el amor que tengo por ti.\n\nEres importante para mí, Rosa. Más de lo que a veces sé expresar. Y aunque a veces nos equivocamos, nunca he dudado de lo que siento. Ojalá nuestras diferencias se arreglen, porque lo que tenemos vale mucho.\n\nFeliz cumpleaños, mi vida. Ojalá este día te haga sonreír y llorar de felicidad, porque eso es exactamente lo que mereces.\n\nTe amo más de lo que las palabras pueden decir.`
  },
  {
    id: "month-5",
    targetDate: new Date(2026, 4, 20), // 20 de mayo 2026
    badge: "5 meses juntos 🌹",
    headerDate: "20 de Mayo, 2026",
    content: "Hoy cumplimos 5 meses juntos, Rosa. Cinco meses de tu sonrisa, de tus abrazos, de aprender a quererte cada día un poco más. No cambiaría ni un segundo de este tiempo contigo. Eres lo mejor que me ha pasado."
  },
  {
    id: "month-6",
    targetDate: new Date(2026, 5, 20), // 20 de junio 2026
    badge: "6 meses juntos 🌹",
    headerDate: "20 de Junio, 2026",
    content: "Seis meses contigo y siento que apenas estamos empezando. Cada día descubro algo nuevo de ti que me enamora más. Gracias por elegirme, Rosa."
  },
  {
    id: "month-7",
    targetDate: new Date(2026, 6, 20),
    badge: "7 meses juntos 🌹",
    headerDate: "20 de Julio, 2026",
    content: "Siete meses y te sigo buscando con los ojos en cualquier lugar. Estar contigo se siente como estar en casa. Te amo, Rosa."
  },
  {
    id: "month-8",
    targetDate: new Date(2026, 7, 20),
    badge: "8 meses juntos 🌹",
    headerDate: "20 de Agosto, 2026",
    content: "Ocho meses juntos y sigo contando los días que pasan a tu lado como si fueran el mejor regalo. Tú haces que todo valga la pena."
  },
  {
    id: "month-9",
    targetDate: new Date(2026, 8, 20),
    badge: "9 meses juntos 🌹",
    headerDate: "20 de Septiembre, 2026",
    content: "Nueve meses contigo, Rosa. Ya no recuerdo bien cómo era la vida sin ti, y no quiero recordarlo. Gracias por quedarte."
  },
  {
    id: "month-10",
    targetDate: new Date(2026, 9, 20),
    badge: "10 meses juntos 🌹",
    headerDate: "20 de Octubre, 2026",
    content: "Diez meses. Un número que suena grande pero que contigo ha pasado volando. Ojalá todos los meses que vienen sean contigo también."
  },
  {
    id: "month-11",
    targetDate: new Date(2026, 10, 20),
    badge: "11 meses juntos 🌹",
    headerDate: "20 de Noviembre, 2026",
    content: "Once meses, Rosa. Casi un año de tenerte y de ser tuyo. El próximo mes lo celebramos juntos, te lo prometo."
  },
  {
    id: "month-12",
    targetDate: new Date(2026, 11, 20),
    badge: "1 año de novios 🎉",
    headerDate: "20 de Diciembre, 2026",
    content: "Un año, mi Rosa. Doce meses de amarte, de crecer contigo, de construir algo hermoso entre los dos. Eres el amor de mi vida y hoy lo celebro contigo. Feliz aniversario."
  }
]

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
]

export default function LetterPage() {
  const [mounted, setMounted] = useState(false)
  const [envelopeOpened, setEnvelopeOpened] = useState(false)
  const [count, setCount] = useState(0)

  const today = new Date()
  const day = today.getDate()
  const month = today.getMonth() + 1
  const year = today.getFullYear()

  const startDate = new Date(2025, 11, 20) // 20 de diciembre de 2025 (month is 0-indexed)
  const totalDays = Math.max(0, Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))

  const isBirthday = day === 12 && month === 5 && year === 2026

  let currentLetter: Letter | null = null
  let nextLetterDate: Date | null = null

  if (isBirthday) {
    currentLetter = letters.find(l => l.id === "birthday") || null
  } else {
    const monthlyLetters = letters.filter(l => l.id !== "birthday")
    const todayStart = new Date(year, month - 1, day)

    const available = monthlyLetters.filter(l => todayStart.getTime() >= l.targetDate.getTime())
    if (available.length > 0) {
      currentLetter = available[available.length - 1]
    }

    const upcoming = monthlyLetters.filter(l => todayStart.getTime() < l.targetDate.getTime())
    if (upcoming.length > 0) {
      nextLetterDate = upcoming[0].targetDate
    }
  }

  useEffect(() => {
    setMounted(true)

    // Animated counter
    const duration = 1500
    const start = performance.now()
    const animateCount = (time: number) => {
      const elapsed = time - start
      const progress = Math.min(elapsed / duration, 1)
      const easeOutQuad = 1 - (1 - progress) * (1 - progress)
      setCount(Math.floor(easeOutQuad * totalDays))
      if (progress < 1) {
        requestAnimationFrame(animateCount)
      }
    }
    requestAnimationFrame(animateCount)
  }, [totalDays])

  if (!mounted) {
    return null
  }

  return (
    <PageTransition>
      <PageHeader eyebrow="Solo para ti" title="Carta Secreta" />

      <div className="flex flex-col items-center px-4 pb-20">
        
        {/* Contador de días juntos */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-10 mt-2 flex items-center justify-center rounded-full border border-rose-800/40 bg-rose-950/40 px-5 py-2 shadow-sm"
        >
          <span className="font-[family-name:var(--font-playfair),Georgia,serif] text-sm font-medium text-rose-200">
            Llevamos <span className="text-rose-400 font-bold">{count}</span> días juntos 🌹
          </span>
        </motion.div>

        {currentLetter ? (
          <>
            <AnimatePresence>
              {!envelopeOpened && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                >
                  <motion.div
                    key="envelope"
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 1.1, y: -20, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    onClick={() => setEnvelopeOpened(true)}
                    className="relative flex h-48 w-72 cursor-pointer items-center justify-center rounded-md bg-[#e6ce9e] shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 active:scale-95"
                  >
                    {/* Back of envelope */}
                    <div className="absolute inset-0 rounded-md bg-[#e6ce9e]" />
                    {/* Bottom flap */}
                    <div className="absolute inset-0 rounded-md border-b-[96px] border-l-[144px] border-r-[144px] border-b-[#d4b572] border-l-transparent border-r-transparent" />
                    {/* Side flaps */}
                    <div className="absolute inset-0 rounded-md border-l-[144px] border-t-[96px] border-b-[96px] border-l-[#dcb87d] border-t-transparent border-b-transparent" />
                    <div className="absolute inset-0 rounded-md border-r-[144px] border-t-[96px] border-b-[96px] border-r-[#dcb87d] border-t-transparent border-b-transparent" />
                    {/* Top flap */}
                    <div className="absolute inset-0 rounded-md border-t-[96px] border-l-[144px] border-r-[144px] border-t-[#c6a362] border-l-transparent border-r-transparent shadow-[0_2px_4px_-1px_rgba(0,0,0,0.15)]" />
                    
                    {/* Wax seal */}
                    <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-rose-800 bg-rose-700 shadow-xl">
                      <Heart className="h-5 w-5 fill-rose-300 text-rose-300" />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {envelopeOpened && (
              <motion.article
                key="letter"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, type: "spring", stiffness: 80, damping: 20 }}
                style={{ borderRadius: "2px 14px 4px 10px" }}
                className="relative w-full max-w-sm overflow-hidden border border-[#dcb87d]/50 bg-[#fdf6e3] p-8 shadow-[inset_0_0_40px_rgba(139,69,19,0.05),0_15px_35px_-5px_rgba(120,53,15,0.25)]"
              >
                {/* Subtle parchment texture overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#fdf6e3] via-transparent to-[#f5e3b5]/30 opacity-70" />
                
                <div className="relative z-10 mb-8 flex flex-col items-center text-center">
                  <span className="mb-4 rounded-full border border-[#c6a362] bg-[#f5e3b5]/60 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#5c4033] shadow-sm">
                    {currentLetter.badge}
                  </span>
                  <h2 className="font-[family-name:var(--font-playfair),Georgia,serif] text-xl font-medium tracking-tight text-[#4a332a]">
                    {currentLetter.headerDate}
                  </h2>
                </div>

                <div className="relative z-10 mx-auto mb-8 h-px w-20 bg-gradient-to-r from-transparent via-[#c6a362] to-transparent opacity-70" />

                <div className="relative z-10 space-y-5 text-center font-[family-name:var(--font-playfair),Georgia,serif] text-[17px] leading-relaxed italic text-[#5c4033]">
                  {currentLetter.content.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <div className="relative z-10 mx-auto mt-10 mb-8 h-px w-20 bg-gradient-to-r from-transparent via-[#c6a362] to-transparent opacity-70" />

                <div className="relative z-10 text-center">
                  <p className="font-[family-name:var(--font-playfair),Georgia,serif] text-xl font-medium italic text-[#4a332a]">
                    Con todo mi amor, Deiner
                  </p>
                </div>
              </motion.article>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex w-full max-w-sm flex-col items-center justify-center rounded-3xl border border-border bg-card p-10 text-center shadow-xl"
          >
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-rose-950/40">
              <Lock className="h-8 w-8 text-rose-400" strokeWidth={1.5} />
            </div>
            
            <h2 className="mb-2 font-[family-name:var(--font-playfair),Georgia,serif] text-2xl font-medium text-foreground">
              Aún no es tiempo
            </h2>
            
            {nextLetterDate && (
              <>
                <p className="mt-2 text-sm text-foreground">
                  Tu próxima carta llega el <span className="font-bold text-rose-400">{nextLetterDate.getDate()} de {MONTH_NAMES[nextLetterDate.getMonth()]}</span>.
                </p>
                <div className="mt-8 rounded-2xl border border-rose-800/50 bg-rose-950/40 px-6 py-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-rose-200">
                    Faltan
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-playfair),Georgia,serif] text-3xl font-medium text-rose-50">
                    {Math.ceil((nextLetterDate.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / (1000 * 60 * 60 * 24))} días
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </div>
    </PageTransition>
  )
}

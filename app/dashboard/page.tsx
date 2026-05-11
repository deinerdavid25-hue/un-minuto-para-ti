"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Camera, Star, Gift, Mail } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"

const sections = [
  {
    href: "/dashboard/memories",
    icon: Camera,
    title: "Recuerdos",
    description: "Momentos que siempre guardaré",
  },
  {
    href: "/dashboard/wishes",
    icon: Star,
    title: "Sueños",
    description: "Todo lo que haremos juntos",
  },
  {
    href: "/dashboard/coupons",
    icon: Gift,
    title: "Cupones",
    description: "Pequeños gestos de amor",
  },
  {
    href: "/dashboard/letter",
    icon: Mail,
    title: "Carta",
    description: "Algo que escribí solo para ti",
  },
]

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        eyebrow="12 de Mayo, 2026"
        title="Bienvenida, Rosa"
        subtitle="Un pequeño lugar construido solo para ti."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {sections.map((section, i) => {
          const Icon = section.icon
          return (
            <motion.div
              key={section.href}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
            >
              <Link
                href={section.href}
                className="group flex h-full flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-sm transition-all hover:scale-[1.02] hover:border-rose/30 active:scale-[0.99]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background transition-colors group-hover:border-rose/40">
                  <Icon
                    className="h-5 w-5 text-foreground transition-colors group-hover:text-rose"
                    strokeWidth={1.25}
                  />
                </span>
                <div>
                  <h2 className="font-serif text-2xl font-normal text-foreground">
                    {section.title}
                  </h2>
                  <p className="mt-2 text-xs text-muted-foreground text-pretty">
                    {section.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-12 flex items-center justify-center gap-3">
        <span className="h-px w-8 bg-border" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Con amor
        </span>
        <span className="h-px w-8 bg-border" />
      </div>
    </div>
  )
}

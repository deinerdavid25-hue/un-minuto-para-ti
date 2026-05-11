"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Camera, Star, Gift, Mail } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { href: "/dashboard", icon: Home, label: "Inicio" },
  { href: "/dashboard/memories", icon: Camera, label: "Recuerdos" },
  { href: "/dashboard/wishes", icon: Star, label: "Sueños" },
  { href: "/dashboard/coupons", icon: Gift, label: "Cupones" },
  { href: "/dashboard/letter", icon: Mail, label: "Carta" },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-white/85 backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-md items-center justify-between px-6 py-3">
        {items.map(({ href, icon: Icon, label }) => {
          const active =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname?.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                className="flex flex-col items-center justify-center gap-1.5 px-2 py-1"
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    active ? "text-rose" : "text-muted-foreground",
                  )}
                  strokeWidth={1.5}
                />
                <span
                  className={cn(
                    "h-1 w-1 rounded-full transition-all",
                    active ? "bg-rose" : "bg-transparent",
                  )}
                />
                <span className="sr-only">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

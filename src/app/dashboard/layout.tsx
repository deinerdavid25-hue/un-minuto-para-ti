import type { ReactNode } from "react"
import { BottomNav } from "@/components/layout/BottomNav"
import { MusicPlayer } from "@/components/layout/MusicPlayer"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background pb-40">
      <main className="mx-auto max-w-3xl px-6 pt-10">{children}</main>
      <MusicPlayer />
      <BottomNav />
    </div>
  )
}

"use client"

import { useState } from "react"
import { Music, Play, Pause } from "lucide-react"
import { motion } from "framer-motion"

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="fixed left-1/2 -translate-x-1/2 bottom-20 z-50"
    >
      <div className="flex items-center gap-3 rounded-full border border-border bg-white/90 px-4 py-2 shadow-md backdrop-blur-md">
        <Music className="h-4 w-4 text-foreground" strokeWidth={1.5} />
        <div className="flex flex-col leading-tight">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Nuestra canción
          </span>
          <span className="font-serif text-sm text-foreground">
            {playing ? "Sonando ahora" : "Reproducir"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pausar" : "Reproducir"}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-rose text-white transition-transform hover:scale-105 active:scale-95"
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Play className="h-3.5 w-3.5 ml-0.5" strokeWidth={2} />
          )}
        </button>
      </div>
    </motion.div>
  )
}

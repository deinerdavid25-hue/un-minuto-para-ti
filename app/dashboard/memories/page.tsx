"use client"

import { motion } from "framer-motion"
import { Plus, Camera } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageTransition } from "@/components/layout/PageTransition"

const memories = [
  { date: "Marzo 2024", caption: "El primer paseo", aspect: "aspect-[3/4]" },
  { date: "Mayo 2024", caption: "Atardecer en el parque", aspect: "aspect-square" },
  { date: "Agosto 2024", caption: "Tu sonrisa", aspect: "aspect-[4/5]" },
  { date: "Octubre 2024", caption: "Café en la mañana", aspect: "aspect-[3/4]" },
  { date: "Enero 2025", caption: "Año nuevo, contigo", aspect: "aspect-square" },
  { date: "Abril 2025", caption: "Tu mirada", aspect: "aspect-[4/5]" },
]

export default function MemoriesPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="Galería"
        title="Recuerdos"
        subtitle="Momentos que nos pertenecen."
      />

      {memories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <Camera className="h-6 w-6 text-muted-foreground" strokeWidth={1.25} />
          <p className="text-sm text-muted-foreground">
            Aún no hay recuerdos. Agrega el primero.
          </p>
          <button
            type="button"
            className="rounded-full border border-rose px-5 py-2 text-xs font-medium text-rose transition-colors hover:bg-rose hover:text-white"
          >
            Agregar recuerdo
          </button>
        </div>
      ) : (
        <div className="columns-2 gap-4 [column-fill:_balance]">
          {memories.map((memory, i) => (
            <motion.figure
              key={memory.date + i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div
                className={`${memory.aspect} w-full bg-gradient-to-br from-gray-100 to-gray-200`}
                aria-hidden="true"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/55 via-black/15 to-transparent p-3 text-white">
                <span className="font-serif text-sm italic opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {memory.caption}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em]">
                  {memory.date}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      )}

      <button
        type="button"
        aria-label="Agregar recuerdo"
        className="fixed bottom-32 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-rose text-white shadow-md transition-all hover:scale-105 active:scale-95"
      >
        <Plus className="h-5 w-5" strokeWidth={1.75} />
      </button>
    </PageTransition>
  )
}

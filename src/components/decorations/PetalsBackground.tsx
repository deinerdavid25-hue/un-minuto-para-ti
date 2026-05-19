"use client"

const petals = Array.from({ length: 12 }).map((_, i) => ({
  id: i,
  left: `${(i * 8.3 + 3) % 100}%`,
  duration: 14 + ((i * 1.7) % 10),
  delay: -((i * 2.1) % 12),
  size: 14 + ((i * 3) % 14),
}))

export function PetalsBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {petals.map((p) => (
        <svg
          key={p.id}
          className="petal"
          style={{
            left: p.left,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            width: p.size,
            height: p.size,
          }}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1a1a1a"
          strokeWidth="0.6"
        >
          <path d="M12 2 C 16 6, 18 12, 12 22 C 6 12, 8 6, 12 2 Z" />
        </svg>
      ))}
    </div>
  )
}

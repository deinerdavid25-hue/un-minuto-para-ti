## Contexto del proyecto "Para Rosa"

**Ruta absoluta:** C:\Users\Sergio\Downloads\carta de amor pwa

### Estructura de carpetas
Todo el código fuente está en `src/`. No hay carpetas de rutas en la raíz.

src/
  app/               ← ÚNICA fuente de rutas Next.js
    page.tsx
    layout.tsx
    globals.css
    dashboard/
      page.tsx
      layout.tsx
      memories/page.tsx
      letter/page.tsx
      wishes/page.tsx
      coupons/page.tsx
    login/page.tsx
  components/        ← componentes compartidos y UI (shadcn)
  context/           ← contextos de React
  hooks/             ← hooks personalizados
  lib/               ← firebase.ts, auth.ts, utils.ts, session.ts
  scripts/           ← scripts de utilidad (no son rutas)
public/
  assets/            ← foto1.jpeg … foto8.jpeg + audio

### Stack técnico
- Next.js 16.2.4 con Webpack (NO Turbopack)
- React 19, TypeScript estricto
- Tailwind CSS v4 — estilos en src/app/globals.css
- Alias @/* → src/* (tsconfig.json)
- framer-motion ^12.38.0
- Radix UI (todos los componentes)
- lucide-react ^0.564.0
- Firebase ^12.13.0
- Servidor: `npm run dev` → http://localhost:3000

### Reglas
- Rutas siempre en `src/app/`, nunca en `app/` raíz
- Componentes en `src/components/`
- Imports con alias `@/` (ej: `@/components/ui/button`)
- middleware en `src/middleware.ts`
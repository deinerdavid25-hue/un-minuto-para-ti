interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: string
}

export function PageHeader({ title, subtitle, eyebrow }: PageHeaderProps) {
  return (
    <header className="mb-10">
      {eyebrow ? (
        <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-3 font-serif text-4xl font-light leading-tight text-foreground sm:text-5xl text-balance">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-3 text-sm text-muted-foreground text-pretty">{subtitle}</p>
      ) : null}
      <div className="mt-6 h-px w-10 bg-rose" />
    </header>
  )
}

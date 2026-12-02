import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow eyebrow-dot">{eyebrow}</p>}
        <h1 className="mt-2.5 font-display text-2xl leading-tight font-semibold tracking-[-0.025em] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}

const tones = {
  primary: "bg-primary/10 text-primary",
  signal: "bg-signal/25 text-signal-foreground",
  emerald: "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
  sky: "bg-sky-600/10 text-sky-700 dark:text-sky-300",
  rose: "bg-rose-600/10 text-rose-700 dark:text-rose-300",
} as const

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
  className,
}: {
  label: string
  value: React.ReactNode
  hint?: string
  icon: LucideIcon
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[0.56rem] tracking-[0.15em] text-muted-foreground uppercase">
          {label}
        </p>
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tones[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-[1.7rem] leading-none font-semibold tracking-tight">
        {value}
      </p>
      {hint && <p className="mt-2 text-[0.66rem] text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function DashboardCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <div>
            {title && <h2 className="font-display text-[0.98rem] font-semibold">{title}</h2>}
            {description && (
              <p className="mt-0.5 text-[0.7rem] text-muted-foreground">{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

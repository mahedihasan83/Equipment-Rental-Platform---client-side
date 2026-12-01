import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

export function Spinner({
  className,
  label = "Loading",
}: {
  className?: string
  label?: string
}) {
  return (
    <span role="status" aria-label={label} className={cn("inline-flex", className)}>
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
    </span>
  )
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <span className="relative grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/20" />
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
          <path
            d="M9 23V9h7.2a4.6 4.6 0 0 1 0 9.2H9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M17.4 18.6 23 23"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="23.6" cy="9.2" r="2.1" className="fill-signal" />
        </svg>
      </span>
      <p className="font-mono text-[0.62rem] tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  )
}

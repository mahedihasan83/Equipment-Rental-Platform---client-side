import { cn } from "@/lib/utils"
import { SITE } from "@/lib/constants"

export function Logo({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-display text-[1.25rem] font-semibold tracking-[-0.03em]",
        className,
      )}
    >
      <span className="relative grid size-9 shrink-0 place-items-center rounded-[11px] bg-primary text-primary-foreground shadow-[0_6px_18px_-8px_rgba(16,58,42,0.8)]">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden="true">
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
      {!compact && (
        <span className="flex flex-col leading-none">
          <span>{SITE.name}</span>
          <span className="mt-0.5 font-mono text-[0.5rem] font-medium tracking-[0.24em] text-muted-foreground uppercase">
            Equipment marketplace
          </span>
        </span>
      )}
    </span>
  )
}

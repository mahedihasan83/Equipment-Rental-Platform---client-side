import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { PackageOpen } from "lucide-react"

import { actionClass } from "@/components/ui/action"
import { cn } from "@/lib/utils"

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  action?: { label: string; href: string } | { label: string; onClick: () => void }
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <div className="mt-5">
          {"href" in action ? (
            <Link href={action.href} className={actionClass({ size: "sm" })}>
              {action.label}
            </Link>
          ) : (
            <button
              type="button"
              onClick={action.onClick}
              className={actionClass({ size: "sm" })}
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

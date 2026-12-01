import { cn } from "@/lib/utils"
import { titleCase } from "@/lib/format"
import type {
  BookingStatus,
  EquipmentStatus,
  PaymentStatus,
} from "@/lib/types"

const bookingTone: Record<BookingStatus, string> = {
  pending: "bg-amber-500/12 text-amber-700 ring-amber-600/20 dark:text-amber-300",
  confirmed:
    "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  ongoing: "bg-sky-600/10 text-sky-700 ring-sky-600/20 dark:text-sky-300",
  completed:
    "bg-emerald-700/10 text-emerald-800 ring-emerald-700/20 dark:text-emerald-300",
  cancelled: "bg-rose-600/10 text-rose-700 ring-rose-600/20 dark:text-rose-300",
}

const paymentTone: Record<PaymentStatus, string> = {
  paid: "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  unpaid: "bg-amber-500/12 text-amber-700 ring-amber-600/20 dark:text-amber-300",
  refunded: "bg-muted text-muted-foreground ring-foreground/10",
}

const equipmentTone: Record<EquipmentStatus, string> = {
  approved:
    "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  pending: "bg-amber-500/12 text-amber-700 ring-amber-600/20 dark:text-amber-300",
  rejected: "bg-rose-600/10 text-rose-700 ring-rose-600/20 dark:text-rose-300",
}

export function StatusBadge({
  value,
  kind = "booking",
  className,
}: {
  value: string
  kind?: "booking" | "payment" | "equipment"
  className?: string
}) {
  const tones =
    kind === "payment"
      ? paymentTone
      : kind === "equipment"
        ? equipmentTone
        : bookingTone

  const tone = (tones as Record<string, string>)[value] ?? equipmentTone.pending

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ring-1 ring-inset whitespace-nowrap",
        tone,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {titleCase(value)}
    </span>
  )
}

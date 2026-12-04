"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { ArrowRight, CalendarClock, ShieldCheck, XCircle } from "lucide-react"

import { ActionLink } from "@/components/ui/action"
import { PageLoader } from "@/components/ui/spinner"

function PaymentCancelled() {
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("booking_id") ?? ""

  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-300">
        <XCircle className="size-8" />
      </span>
      <p className="mt-6 font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground uppercase">
        Checkout cancelled
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        No payment was taken.
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your booking is saved as unpaid and the dates stay reserved for 30
        minutes. You can finish the payment whenever you are ready.
      </p>

      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        {bookingId ? (
          <ActionLink href={`/checkout/${bookingId}`}>
            Try payment again
            <ArrowRight className="size-4" />
          </ActionLink>
        ) : (
          <ActionLink href="/equipment">Browse equipment</ActionLink>
        )}
        <ActionLink href="/dashboard/rentals" variant="outline">
          Go to my rentals
        </ActionLink>
      </div>

      <div className="mt-8 grid w-full max-w-lg gap-3 text-left sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <CalendarClock className="size-4 text-primary" />
          <p className="mt-2 text-[0.78rem] font-semibold">
            Dates held briefly
          </p>
          <p className="mt-1 text-[0.7rem] text-muted-foreground">
            Unpaid bookings expire automatically, so owners never lose a slot.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <ShieldCheck className="size-4 text-primary" />
          <p className="mt-2 text-[0.78rem] font-semibold">Secure checkout</p>
          <p className="mt-1 text-[0.7rem] text-muted-foreground">
            Card details are handled by Stripe and never touch our servers.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function PaymentCancelPage() {
  return (
    <React.Suspense fallback={<PageLoader label="Loading checkout" />}>
      <PaymentCancelled />
    </React.Suspense>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  PartyPopper,
  Receipt,
  XCircle,
} from "lucide-react"

import { ActionLink, actionClass } from "@/components/ui/action"
import { PageLoader } from "@/components/ui/spinner"
import { StatusBadge } from "@/components/status-badge"
import { api, ApiError } from "@/lib/api"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Booking } from "@/lib/types"

function PaymentResult() {
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("booking_id") ?? ""
  const sessionId = searchParams.get("session_id") ?? ""
  const cancelled = searchParams.get("cancelled") === "1"

  const [booking, setBooking] = React.useState<Booking | null>(null)
  const [state, setState] = React.useState<"loading" | "success" | "error">(
    "loading"
  )
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    if (cancelled) {
      setState("error")
      setError("Payment was cancelled. Your dates were released.")
      return
    }
    if (!bookingId) {
      setState("error")
      setError("We could not find that booking reference.")
      return
    }

    let active = true
    api.payments
      .verify(bookingId, sessionId || `pending_${bookingId}`)
      .then((response) => {
        if (!active) return
        setBooking(response.data)
        setState("success")
      })
      .catch((reason: ApiError) => {
        if (!active) return
        setError(reason.message)
        setState("error")
      })

    return () => {
      active = false
    }
  }, [bookingId, sessionId, cancelled])

  if (state === "loading") {
    return <PageLoader label="Confirming your payment" />
  }

  if (state === "error") {
    return (
      <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <XCircle className="size-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
          Payment not completed
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          <ActionLink href="/dashboard/rentals">Go to my rentals</ActionLink>
          <ActionLink href="/equipment" variant="outline">
            Browse equipment
          </ActionLink>
        </div>
      </div>
    )
  }

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-xl">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-7 text-center shadow-[0_30px_70px_-45px_rgba(14,36,27,0.5)] sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(70%_100%_at_50%_0%,color-mix(in_oklab,var(--signal)_22%,transparent),transparent)]"
          />
          <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-emerald-600 text-white shadow-lg">
            <PartyPopper className="size-8" />
          </span>
          <p className="relative mt-5 font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground uppercase">
            Payment confirmed
          </p>
          <h1 className="relative mt-2 font-display text-3xl font-semibold tracking-tight">
            Your rental is locked in.
          </h1>
          <p className="relative mt-2 text-sm text-muted-foreground">
            A Stripe receipt has been attached to the booking below. The owner
            has been notified.
          </p>

          {booking && (
            <div className="relative mt-7 rounded-2xl border border-border bg-background p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.54rem] tracking-[0.14em] text-muted-foreground uppercase">
                    {booking.equipment.category}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold">
                    {booking.equipment.name}
                  </h2>
                </div>
                <StatusBadge kind="booking" value={booking.bookingStatus} />
              </div>
              <dl className="mt-4 grid gap-3 text-[0.75rem] sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 size-3.5 text-muted-foreground" />
                  <div>
                    <dt className="text-muted-foreground">Rental window</dt>
                    <dd className="font-medium">
                      {formatDate(booking.startDate)} →{" "}
                      {formatDate(booking.endDate)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Receipt className="mt-0.5 size-3.5 text-muted-foreground" />
                  <div>
                    <dt className="text-muted-foreground">Total paid</dt>
                    <dd className="font-medium">
                      {formatCurrency(booking.totalAmount, 2)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-3.5 text-muted-foreground" />
                  <div>
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="font-medium">{booking.deliveryAddress}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 size-3.5 text-muted-foreground" />
                  <div>
                    <dt className="text-muted-foreground">Owner</dt>
                    <dd className="font-medium">{booking.owner.name}</dd>
                  </div>
                </div>
              </dl>
            </div>
          )}

          <div className="relative mt-6 flex flex-col gap-2 sm:flex-row">
            <ActionLink href="/dashboard/rentals" className="flex-1">
              View my rentals
              <ArrowRight className="size-4" />
            </ActionLink>
            <ActionLink href="/equipment" variant="outline" className="flex-1">
              Keep browsing
            </ActionLink>
          </div>

          <p className="relative mt-5 flex items-center justify-center gap-1.5 text-[0.66rem] text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            Booking reference {booking?._id ?? bookingId}
          </p>
        </div>

        <p className="mt-5 text-center text-[0.7rem] text-muted-foreground">
          Need to change something?{" "}
          <Link
            href="/dashboard/rentals"
            className={actionClass({
              variant: "ghost",
              size: "sm",
              className: "h-auto px-1 py-0 text-primary underline",
            })}
          >
            Manage this booking
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <React.Suspense fallback={<PageLoader label="Loading receipt" />}>
      <PaymentResult />
    </React.Suspense>
  )
}

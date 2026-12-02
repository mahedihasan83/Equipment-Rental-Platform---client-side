"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"

import { ActionButton, ActionLink } from "@/components/ui/action"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/status-badge"
import { api, ApiError, DEMO_MODE } from "@/lib/api"
import { formatCurrency, formatDate, rentalUnit } from "@/lib/format"
import type { Booking } from "@/lib/types"

export function CheckoutView({ id }: { id: string }) {
  const router = useRouter()
  const [booking, setBooking] = React.useState<Booking | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [paying, setPaying] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    api.bookings
      .get(id)
      .then((response) => {
        if (!cancelled) setBooking(response.data)
      })
      .catch((reason: ApiError) => {
        if (!cancelled) setError(reason.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  async function handlePayment() {
    setPaying(true)
    try {
      const { url } = await api.payments.checkout(id)
      if (/^https?:\/\//i.test(url)) {
        window.location.href = url
      } else {
        router.push(url)
      }
    } catch (reason) {
      toast.error(
        reason instanceof ApiError ? reason.message : "Could not start checkout",
      )
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div className="shell py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="shell flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-semibold">Booking not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "This booking is no longer available."}
        </p>
        <ActionLink href="/dashboard/rentals" className="mt-6">
          Go to my rentals
        </ActionLink>
      </div>
    )
  }

  if (booking.paymentStatus === "paid") {
    return (
      <div className="shell flex min-h-[60vh] flex-col items-center justify-center text-center">
        <span className="grid size-14 place-items-center rounded-full bg-emerald-600/10 text-emerald-600">
          <Check className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold">
          This booking is already paid
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {booking.equipment.name} · {formatDate(booking.startDate)}
        </p>
        <ActionLink href="/dashboard/rentals" className="mt-6">
          View my rentals
        </ActionLink>
      </div>
    )
  }

  const unit = rentalUnit(booking.equipment.rentalType)

  return (
    <div className="shell py-8 lg:py-12">
      <Link
        href={`/equipment/${booking.equipment._id}`}
        className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to equipment
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow eyebrow-dot">Secure checkout</p>
          <h1 className="display-2 mt-3">
            One last step to{" "}
            <span className="text-muted-foreground">lock it in.</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge kind="payment" value={booking.paymentStatus} />
          <StatusBadge kind="booking" value={booking.bookingStatus} />
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_23rem]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex flex-col gap-4 p-5 sm:flex-row">
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-44">
                <Image
                  src={booking.equipment.image || "/equipment-placeholder.svg"}
                  alt={booking.equipment.name}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.56rem] tracking-[0.14em] text-muted-foreground uppercase">
                  {booking.equipment.category}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold">
                  {booking.equipment.name}
                </h2>
                <p className="mt-1 text-[0.72rem] text-muted-foreground">
                  {booking.equipment.location} · Owner {booking.owner.name}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[0.68rem]">
                  <span className="rounded-full bg-muted px-2.5 py-1">
                    {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-1">
                    {booking.quantity} unit{booking.quantity > 1 ? "s" : ""}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-1">
                    {booking.units} {unit}
                    {booking.units > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 border-t border-border p-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[0.54rem] tracking-[0.14em] text-muted-foreground uppercase">
                  Delivery address
                </p>
                <p className="mt-1 text-[0.78rem]">{booking.deliveryAddress}</p>
                <p className="mt-1 text-[0.7rem] text-muted-foreground">
                  {booking.contactNumber}
                </p>
              </div>
              <div>
                <p className="font-mono text-[0.54rem] tracking-[0.14em] text-muted-foreground uppercase">
                  Notes for the owner
                </p>
                <p className="mt-1 text-[0.78rem] text-muted-foreground">
                  {booking.notes || "No additional notes"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-semibold">Price breakdown</h2>
            <dl className="mt-4 space-y-2.5 text-[0.8rem]">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  {formatCurrency(booking.unitPrice)} × {booking.units} {unit}
                  {booking.units > 1 ? "s" : ""} × {booking.quantity}
                </dt>
                <dd>{formatCurrency(booking.subtotal, 2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Service fee</dt>
                <dd>{formatCurrency(booking.serviceFee, 2)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd className="font-display text-xl">
                  {formatCurrency(booking.totalAmount, 2)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-semibold">
              What happens after payment
            </h2>
            <ul className="mt-3 space-y-2.5 text-[0.78rem] text-muted-foreground">
              {[
                "Your booking is confirmed and the owner is notified instantly.",
                "Pickup or delivery details appear in My Rentals with the owner's contact.",
                "A Stripe receipt is stored against the booking in your dashboard.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 font-display text-base font-semibold">
              <CreditCard className="size-4" />
              Pay with Stripe
            </div>
            <p className="mt-1.5 text-[0.72rem] leading-relaxed text-muted-foreground">
              You’ll be redirected to Stripe’s secure checkout. Card details are
              never stored on RigRent servers.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/60 p-3">
              <span className="text-[0.72rem] text-muted-foreground">Amount due</span>
              <span className="font-display text-xl font-semibold">
                {formatCurrency(booking.totalAmount, 2)}
              </span>
            </div>

            <ActionButton
              size="lg"
              className="mt-4 w-full"
              onClick={handlePayment}
              disabled={paying}
            >
              {paying ? "Redirecting…" : "Continue to Stripe"}
            </ActionButton>

            <div className="mt-4 space-y-2 text-[0.64rem] text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <Lock className="size-3" />
                256-bit encrypted checkout
              </p>
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="size-3" />
                Free cancellation up to 48h before start
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarDays className="size-3" />
                Dates held for 30 minutes
              </p>
            </div>

            {DEMO_MODE && (
              <p className="mt-4 rounded-lg border border-dashed border-border bg-background p-2.5 text-[0.62rem] leading-relaxed text-muted-foreground">
                Demo mode: checkout is simulated, no card details are required.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

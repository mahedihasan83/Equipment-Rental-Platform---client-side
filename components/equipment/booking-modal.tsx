"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Minus, Plus } from "lucide-react"
import { toast } from "sonner"

import { ActionButton } from "@/components/ui/action"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { formatCurrency } from "@/lib/format"
import { addDaysISO, quoteBooking, todayISO } from "@/lib/pricing"
import type { Equipment } from "@/lib/types"

export function BookingModal({
  equipment,
  open,
  onOpenChange,
}: {
  equipment: Equipment
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { user } = useAuth()

  const [startDate, setStartDate] = React.useState(todayISO())
  const [endDate, setEndDate] = React.useState(addDaysISO(todayISO(), 2))
  const [quantity, setQuantity] = React.useState(1)
  const [contactNumber, setContactNumber] = React.useState(user?.phone ?? "")
  const [deliveryAddress, setDeliveryAddress] = React.useState(user?.address ?? "")
  const [notes, setNotes] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const quote = quoteBooking(
    equipment.price,
    equipment.rentalType,
    startDate,
    endDate,
    quantity,
  )
  const maxQuantity = Math.max(1, equipment.availableQuantity)

  React.useEffect(() => {
    if (open) {
      setStartDate(todayISO())
      setEndDate(addDaysISO(todayISO(), 2))
      setQuantity(1)
      setContactNumber(user?.phone ?? "")
      setDeliveryAddress(user?.address ?? "")
      setNotes("")
    }
  }, [open, user?.phone, user?.address])

  const invalidDates = !startDate || !endDate || quote.units === 0
  const canSubmit =
    !invalidDates &&
    quantity >= 1 &&
    quantity <= maxQuantity &&
    contactNumber.trim().length >= 7 &&
    deliveryAddress.trim().length >= 6

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!canSubmit) {
      toast.error("Please complete the booking details")
      return
    }
    setSubmitting(true)
    try {
      const { data } = await api.bookings.create({
        equipmentId: equipment._id,
        startDate,
        endDate,
        quantity,
        contactNumber: contactNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        notes: notes.trim() || undefined,
      })
      toast.success("Booking created", {
        description: "Complete payment to lock in your dates.",
      })
      onOpenChange(false)
      router.push(`/checkout/${data._id}`)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not create booking")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold">
            Book this equipment
          </DialogTitle>
          <DialogDescription>
            {equipment.name} · {formatCurrency(equipment.price)} per{" "}
            {equipment.rentalType.replace("ly", "")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-1 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="startDate" className="field-label">
                Start date
              </label>
              <input
                id="startDate"
                type="date"
                min={todayISO()}
                value={startDate}
                onChange={(event) => {
                  const value = event.target.value
                  setStartDate(value)
                  if (value >= endDate) setEndDate(addDaysISO(value, 1))
                }}
                className="input-base"
                required
              />
            </div>
            <div>
              <label htmlFor="endDate" className="field-label">
                End date
              </label>
              <input
                id="endDate"
                type="date"
                min={addDaysISO(startDate || todayISO(), 1)}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="input-base"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
            <div>
              <p className="text-[0.78rem] font-semibold">Quantity</p>
              <p className="text-[0.65rem] text-muted-foreground">
                {equipment.availableQuantity} available for these dates
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                className="grid size-8 place-items-center rounded-full border border-border bg-card disabled:opacity-40"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-8 text-center font-display text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((value) => Math.min(maxQuantity, value + 1))
                }
                disabled={quantity >= maxQuantity}
                className="grid size-8 place-items-center rounded-full border border-border bg-card disabled:opacity-40"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="contactNumber" className="field-label">
              Contact number
            </label>
            <input
              id="contactNumber"
              value={contactNumber}
              onChange={(event) => setContactNumber(event.target.value)}
              placeholder="+1 (415) 555-0123"
              className="input-base"
              required
            />
          </div>

          <div>
            <label htmlFor="deliveryAddress" className="field-label">
              Delivery / pickup address
            </label>
            <input
              id="deliveryAddress"
              value={deliveryAddress}
              onChange={(event) => setDeliveryAddress(event.target.value)}
              placeholder="Street, city, postcode"
              className="input-base"
              required
            />
          </div>

          <div>
            <label htmlFor="notes" className="field-label">
              Additional notes <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              placeholder="Site access, delivery window, operator needs…"
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/15"
            />
          </div>

          <div className="rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between text-[0.75rem]">
              <span className="text-muted-foreground">
                {formatCurrency(equipment.price)} × {quote.units} {quote.unitLabel}
                {quote.units > 1 ? "s" : ""} × {quantity}
              </span>
              <span className="font-medium">{formatCurrency(quote.subtotal, 2)}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[0.75rem]">
              <span className="text-muted-foreground">Service fee (6%)</span>
              <span className="font-medium">{formatCurrency(quote.serviceFee, 2)}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5">
              <span className="text-[0.8rem] font-semibold">Total due</span>
              <span className="font-display text-xl font-semibold">
                {formatCurrency(quote.total, 2)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-[0.65rem] text-muted-foreground">
            <CalendarDays className="size-3.5" />
            Availability is checked again before the booking is confirmed.
          </div>

          <ActionButton
            type="submit"
            size="lg"
            className="w-full"
            disabled={!canSubmit || submitting}
          >
            {submitting ? <Spinner className="text-primary-foreground" /> : null}
            {submitting ? "Creating booking…" : `Continue to payment · ${formatCurrency(quote.total, 2)}`}
          </ActionButton>
        </form>
      </DialogContent>
    </Dialog>
  )
}

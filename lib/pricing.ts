import type { RentalType } from "./types"

export const SERVICE_FEE_RATE = 0.06

export const RENTAL_UNIT_LABEL: Record<RentalType, string> = {
  daily: "day",
  weekly: "week",
  monthly: "month",
}

export function computeUnits(
  startDate: string,
  endDate: string,
  rentalType: RentalType,
) {
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0
  const days = Math.max(1, Math.ceil((end - start) / 86_400_000))
  if (rentalType === "weekly") return Math.ceil(days / 7)
  if (rentalType === "monthly") return Math.ceil(days / 30)
  return days
}

export interface Quote {
  units: number
  unitLabel: string
  subtotal: number
  serviceFee: number
  total: number
}

export function quoteBooking(
  price: number,
  rentalType: RentalType,
  startDate: string,
  endDate: string,
  quantity: number,
): Quote {
  const units = computeUnits(startDate, endDate, rentalType)
  const subtotal = Math.round(price * units * Math.max(1, quantity) * 100) / 100
  const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE * 100) / 100
  return {
    units,
    unitLabel: RENTAL_UNIT_LABEL[rentalType],
    subtotal,
    serviceFee,
    total: Math.round((subtotal + serviceFee) * 100) / 100,
  }
}

export function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function addDaysISO(value: string, days: number) {
  const date = new Date(value)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

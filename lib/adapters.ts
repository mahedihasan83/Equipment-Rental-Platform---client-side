import type {
  AdminAnalytics,
  AuthResponse,
  Booking,
  BookingEquipment,
  BookingStatus,
  CreateEquipmentInput,
  Equipment,
  EquipmentOwner,
  EquipmentStatus,
  OwnerAnalytics,
  Paginated,
  PaymentStatus,
  RentalType,
  Role,
  User,
} from "./types"

/**
 * The Express API stores equipment and bookings in flat, database-friendly
 * shapes (rentalPrice, ownerEmail, durationUnits, ...), while every UI
 * component is written against the richer domain types in `lib/types.ts`.
 *
 * These adapters are the single translation layer between the two. They are
 * intentionally tolerant: the same functions are used for the real API, for
 * the localStorage demo API (which already returns domain shapes) and for
 * cached payloads, so every getter falls back to a sensible default.
 */

type Raw = Record<string, unknown>

function asRecord(value: unknown): Raw {
  return value && typeof value === "object" ? (value as Raw) : {}
}

function str(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value
  if (value === null || value === undefined) return fallback
  return String(value)
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function bool(value: unknown): boolean {
  return value === true || value === "true"
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

export function normalizeRole(value: unknown): Role {
  const role = str(value).toLowerCase()
  return role === "owner" || role === "admin" ? role : "customer"
}

export function normalizeRentalType(value: unknown): RentalType {
  const type = str(value).toLowerCase()
  return type === "weekly" || type === "monthly" ? type : "daily"
}

export function normalizeEquipmentStatus(value: unknown): EquipmentStatus {
  const status = str(value).toLowerCase()
  if (status === "approved" || status === "rejected") return status
  return "pending"
}

export function normalizePaymentStatus(value: unknown): PaymentStatus {
  const status = str(value).toLowerCase()
  if (status === "paid") return "paid"
  if (status === "refunded") return "refunded"
  // The API uses "pending" for unpaid bookings and "failed" for failed
  // payments; the UI only knows unpaid/paid/refunded.
  return "unpaid"
}

export function normalizeBookingStatus(value: unknown): BookingStatus {
  const status = str(value).toLowerCase()
  if (
    status === "confirmed" ||
    status === "ongoing" ||
    status === "completed" ||
    status === "cancelled"
  ) {
    return status
  }
  return "pending"
}

function normalizeCondition(value: unknown): Equipment["condition"] {
  const condition = str(value).trim().toLowerCase()
  if (condition === "new" || condition === "brand new") return "new"
  if (condition === "excellent" || condition === "like new") return "excellent"
  if (condition === "fair") return "fair"
  return "good"
}

export function normalizeUser(payload: unknown): User {
  const raw = asRecord(payload)
  return {
    _id: str(raw._id ?? raw.id),
    name: str(raw.name, "RigRent member"),
    email: str(raw.email),
    photoURL: str(raw.photoURL),
    role: normalizeRole(raw.role),
    phone: str(raw.phone),
    address: str(raw.address),
    bio: str(raw.bio) || undefined,
    createdAt: str(raw.createdAt) || undefined,
    joinedAt: str(raw.joinedAt ?? raw.createdAt) || undefined,
  }
}

export function normalizeUserList(payload: unknown): User[] {
  return asArray(payload).map(normalizeUser)
}

function normalizeOwner(raw: Raw, source: Raw): EquipmentOwner {
  return {
    // The API stores ownerName/ownerEmail on the equipment document rather
    // than a reference, so email doubles as a stable id for client keys.
    _id: str(raw._id ?? source.ownerId ?? source.ownerEmail),
    name: str(raw.name ?? source.ownerName, "RigRent owner"),
    email: str(raw.email ?? source.ownerEmail),
    photoURL: str(raw.photoURL ?? source.ownerPhoto),
    phone: str(raw.phone) || undefined,
    location: str(raw.location ?? source.location) || undefined,
    createdAt: str(raw.createdAt) || undefined,
  }
}

export function normalizeEquipment(payload: unknown): Equipment {
  const raw = asRecord(payload)
  const availableQuantity = num(
    raw.availableQuantity ?? raw.quantity,
    0,
  )
  return {
    _id: str(raw._id ?? raw.id),
    name: str(raw.name),
    description: str(raw.description),
    category: str(raw.category),
    location: str(raw.location),
    price: num(raw.price ?? raw.rentalPrice),
    rentalType: normalizeRentalType(raw.rentalType),
    // The API tracks a single stock number; expose it as both total and
    // available quantity so the dashboard stock widget stays meaningful.
    quantity: num(raw.quantity ?? raw.availableQuantity ?? availableQuantity),
    availableQuantity,
    condition: normalizeCondition(raw.condition),
    brand: str(raw.brand, "Generic"),
    model: str(raw.model, "Standard"),
    image: str(raw.image),
    terms: str(raw.terms),
    status: normalizeEquipmentStatus(raw.status),
    featured: bool(raw.featured),
    rating: raw.rating === undefined ? undefined : num(raw.rating),
    reviewCount:
      raw.reviewCount === undefined ? undefined : num(raw.reviewCount),
    owner: normalizeOwner(asRecord(raw.owner), raw),
    createdAt: str(raw.createdAt, new Date().toISOString()),
    updatedAt: str(raw.updatedAt) || undefined,
  }
}

export function normalizeEquipmentList(payload: unknown): Equipment[] {
  return asArray(payload).map(normalizeEquipment)
}

export function normalizePaginatedEquipment(
  payload: unknown,
): Paginated<Equipment> {
  const body = asRecord(payload)
  const pagination = asRecord(body.pagination)
  const rows = asArray(body.data)
  const total = num(pagination.total ?? body.total, rows.length)
  const limit = num(pagination.limit ?? body.limit, rows.length || 9)
  const pages = num(
    pagination.totalPages ?? body.pages,
    Math.max(1, Math.ceil(total / Math.max(limit, 1))),
  )
  return {
    data: rows.map(normalizeEquipment),
    total,
    page: num(pagination.page ?? body.page, 1),
    pages,
    limit,
  }
}

export function normalizeBooking(payload: unknown): Booking {
  const raw = asRecord(payload)
  const equipmentRaw = asRecord(raw.equipment)
  const customerRaw = asRecord(raw.customer)
  const ownerRaw = asRecord(raw.owner)

  const equipment: BookingEquipment = {
    _id: str(equipmentRaw._id ?? raw.equipmentId),
    name: str(equipmentRaw.name ?? raw.equipmentName),
    image: str(equipmentRaw.image ?? raw.equipmentImage),
    category: str(equipmentRaw.category ?? raw.equipmentCategory),
    price: num(equipmentRaw.price ?? raw.unitPrice),
    rentalType: normalizeRentalType(equipmentRaw.rentalType ?? raw.rentalType),
    location: str(equipmentRaw.location ?? raw.deliveryAddress),
  }

  const totalAmount = num(raw.totalAmount)
  const subtotal =
    raw.subtotal === undefined ? totalAmount : num(raw.subtotal)
  const serviceFee =
    raw.serviceFee === undefined
      ? Math.max(0, Math.round((totalAmount - subtotal) * 100) / 100)
      : num(raw.serviceFee)

  return {
    _id: str(raw._id ?? raw.id),
    customer: {
      _id: str(customerRaw._id ?? raw.customerEmail),
      name: str(customerRaw.name ?? raw.customerName, "Customer"),
      email: str(customerRaw.email ?? raw.customerEmail),
      photoURL: str(customerRaw.photoURL ?? raw.customerPhoto),
      phone: str(customerRaw.phone ?? raw.contactNumber) || undefined,
      location: str(customerRaw.location ?? raw.deliveryAddress) || undefined,
    },
    owner: {
      _id: str(ownerRaw._id ?? raw.ownerEmail),
      name: str(ownerRaw.name ?? raw.ownerName, "RigRent owner"),
      email: str(ownerRaw.email ?? raw.ownerEmail),
      photoURL: str(ownerRaw.photoURL ?? raw.ownerPhoto),
      phone: str(ownerRaw.phone) || undefined,
    },
    equipment,
    startDate: str(raw.startDate),
    endDate: str(raw.endDate),
    quantity: num(raw.quantity, 1),
    units: num(raw.units ?? raw.durationUnits, 1),
    unitPrice: num(raw.unitPrice ?? equipment.price),
    subtotal,
    serviceFee,
    totalAmount,
    contactNumber: str(raw.contactNumber),
    deliveryAddress: str(raw.deliveryAddress),
    notes: str(raw.notes) || undefined,
    paymentStatus: normalizePaymentStatus(raw.paymentStatus),
    bookingStatus: normalizeBookingStatus(raw.bookingStatus),
    transactionId: str(raw.transactionId) || undefined,
    paidAt: str(raw.paidAt) || undefined,
    createdAt: str(raw.createdAt, new Date().toISOString()),
  }
}

export function normalizeBookingList(payload: unknown): Booking[] {
  return asArray(payload).map(normalizeBooking)
}

/**
 * Favorites come back as join rows `{ equipmentId, equipment }` from the API
 * and as plain equipment objects from the demo layer.
 */
export function normalizeFavoriteList(payload: unknown): Equipment[] {
  return asArray(payload).map((row) => {
    const record = asRecord(row)
    return normalizeEquipment(record.equipment ?? record)
  })
}

export function normalizeAuthResponse(payload: unknown): AuthResponse {
  const body = asRecord(payload)
  const data = asRecord(body.data)
  return {
    token: str(body.token ?? data.token),
    user: normalizeUser(body.user ?? data.user),
  }
}

export function normalizeMe(payload: unknown): { user: User } {
  const body = asRecord(payload)
  return {
    user: normalizeUser(body.user ?? body.data ?? payload),
  }
}

export function normalizeCheckout(payload: unknown): { url: string } {
  const body = asRecord(payload)
  const data = asRecord(body.data)
  return { url: str(body.url ?? data.url) }
}

export function normalizeVerify(payload: unknown): { data: Booking } {
  const body = asRecord(payload)
  const data = asRecord(body.data)
  const booking = data.booking ?? body.booking ?? body.data ?? payload
  return { data: normalizeBooking(booking) }
}

function statusEntries(byStatus: Raw): { name: string; value: number }[] {
  return Object.entries(byStatus)
    .filter(([name]) => name !== "total")
    .map(([name, value]) => ({ name, value: num(value) }))
}

export function normalizeAdminAnalytics(payload: unknown): AdminAnalytics {
  const outer = asRecord(payload)
  const root = asRecord(outer.data ?? outer)
  const overview = asRecord(root.overview)
  const totals = asRecord(root.totals)
  const users = asRecord(root.users)
  const byRole = asRecord(users.byRole)
  const byStatus = asRecord(asRecord(root.bookings).byStatus)

  const monthly = asArray(root.monthly).map((entry) => {
    const row = asRecord(entry)
    return {
      month: str(row.label ?? row.month),
      bookings: num(row.bookings),
      revenue: num(row.revenue),
    }
  })
  const categories = asArray(root.categories).map((entry) => {
    const row = asRecord(entry)
    return {
      name: str(row.name ?? row.category),
      count: num(row.count ?? row.total),
    }
  })
  const canonicalStatus = asArray(root.bookingStatus).map((entry) => {
    const row = asRecord(entry)
    return { name: str(row.name), value: num(row.value) }
  })

  return {
    totals: {
      users: num(totals.users ?? overview.totalUsers ?? users.total),
      customers: num(totals.customers ?? byRole.customer),
      owners: num(totals.owners ?? byRole.owner),
      equipment: num(totals.equipment ?? overview.totalEquipment),
      pendingEquipment: num(
        totals.pendingEquipment ?? overview.pendingApprovals,
      ),
      bookings: num(totals.bookings ?? overview.totalBookings),
      activeRentals: num(totals.activeRentals ?? overview.activeRentals),
      completedRentals: num(
        totals.completedRentals ?? overview.completedRentals,
      ),
      revenue: num(totals.revenue ?? overview.totalRevenue),
    },
    monthly,
    categories,
    bookingStatus: canonicalStatus.length
      ? canonicalStatus
      : statusEntries(byStatus),
  }
}

export function normalizeOwnerAnalytics(payload: unknown): OwnerAnalytics {
  const outer = asRecord(payload)
  const root = asRecord(outer.data ?? outer)
  const overview = asRecord(root.overview)
  const totals = asRecord(root.totals)
  const byStatus = asRecord(asRecord(root.bookings).byStatus)

  const monthly = asArray(root.monthly).map((entry) => {
    const row = asRecord(entry)
    return {
      month: str(row.label ?? row.month),
      bookings: num(row.bookings),
      earnings: num(row.earnings ?? row.revenue),
    }
  })
  const topEquipment = asArray(root.topEquipment).map((entry) => {
    const row = asRecord(entry)
    return {
      name: str(row.name),
      rentals: num(row.rentals),
      earnings: num(row.earnings ?? row.revenue),
    }
  })
  const canonicalStatus = asArray(root.bookingStatus).map((entry) => {
    const row = asRecord(entry)
    return { name: str(row.name), value: num(row.value) }
  })

  return {
    totals: {
      equipment: num(
        totals.equipment ??
          overview.totalListedEquipment ??
          overview.totalEquipment,
      ),
      approvedEquipment: num(
        totals.approvedEquipment ?? overview.approvedEquipment,
      ),
      pendingEquipment: num(
        totals.pendingEquipment ?? overview.pendingApprovals,
      ),
      bookings: num(totals.bookings ?? overview.totalBookings),
      activeRentals: num(totals.activeRentals ?? overview.activeRentals),
      completedRentals: num(
        totals.completedRentals ?? overview.completedRentals,
      ),
      earnings: num(totals.earnings ?? overview.totalEarnings),
    },
    monthly,
    topEquipment,
    bookingStatus: canonicalStatus.length
      ? canonicalStatus
      : statusEntries(byStatus),
  }
}

/** Convert the UI's equipment form payload into the API's field names. */
export function toEquipmentPayload(
  input: Partial<CreateEquipmentInput>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  if (input.name !== undefined) payload.name = input.name
  if (input.description !== undefined) payload.description = input.description
  if (input.category !== undefined) payload.category = input.category
  if (input.location !== undefined) payload.location = input.location
  if (input.price !== undefined) payload.rentalPrice = input.price
  if (input.rentalType !== undefined) payload.rentalType = input.rentalType
  if (input.quantity !== undefined) payload.availableQuantity = input.quantity
  if (input.condition !== undefined) {
    payload.condition = input.condition
      .replace(/\b\w/g, (character) => character.toUpperCase())
      .replace("Like New", "Excellent")
  }
  if (input.brand !== undefined) payload.brand = input.brand
  if (input.model !== undefined) payload.model = input.model
  if (input.image !== undefined) payload.image = input.image
  if (input.terms !== undefined) payload.terms = input.terms
  return payload
}

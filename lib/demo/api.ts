import type {
  AdminAnalytics,
  Booking,
  BookingStatus,
  CreateBookingInput,
  CreateEquipmentInput,
  Equipment,
  EquipmentQuery,
  OwnerAnalytics,
  Paginated,
  ProfileInput,
  Role,
  User,
} from "../types"
import { computeUnits, SERVICE_FEE_RATE, buildSeed } from "./seed"
import type { DemoDB, DemoUser } from "./seed"

const STORAGE_KEY = "rigrent_demo_db_v1"

export class DemoApiError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

function canUseStorage() {
  return typeof window !== "undefined" && !!window.localStorage
}

function read(): DemoDB {
  if (!canUseStorage()) return buildSeed()
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seed = buildSeed()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }
  try {
    return JSON.parse(raw) as DemoDB
  } catch {
    const seed = buildSeed()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }
}

function write(db: DemoDB) {
  if (canUseStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  }
}

export function resetDemoData() {
  if (canUseStorage()) {
    window.localStorage.removeItem(STORAGE_KEY)
    write(buildSeed())
  }
}

function nextId(db: DemoDB, prefix: string) {
  db.counter += 1
  return `${prefix}_${db.counter}`
}

export function makeDemoToken(user: DemoUser) {
  const payload = {
    sub: user._id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
  }
  const encoded = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
  return `demo.${encoded}.signature`
}

function currentUser(db: DemoDB, token: string | null) {
  if (!token) throw new DemoApiError("Not authenticated", 401)
  if (token.startsWith("demo.")) {
    try {
      const encoded = token.split(".")[1]
      const json = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"))
      const payload = JSON.parse(json) as { sub: string; exp: number }
      if (payload.exp * 1000 < Date.now()) {
        throw new DemoApiError("Session expired", 401)
      }
      const user = db.users.find((item) => item._id === payload.sub)
      if (!user) throw new DemoApiError("Account not found", 401)
      return user
    } catch {
      throw new DemoApiError("Invalid session", 401)
    }
  }
  throw new DemoApiError("Invalid session", 401)
}

function publicUser(user: DemoUser): User {
  const { password: _password, ...rest } = user
  return rest
}

function requireRole(user: DemoUser, roles: Role[]) {
  if (!roles.includes(user.role)) {
    throw new DemoApiError("You do not have permission to do that", 403)
  }
}

const round2 = (value: number) => Math.round(value * 100) / 100

function matchesQuery(item: Equipment, query: EquipmentQuery) {
  const search = query.search?.trim().toLowerCase()
  if (search) {
    const haystack = `${item.name} ${item.category} ${item.location} ${item.brand} ${item.model}`.toLowerCase()
    if (!haystack.includes(search)) return false
  }
  if (query.category && item.category !== query.category) return false
  if (query.rentalType && item.rentalType !== query.rentalType) return false
  if (typeof query.minPrice === "number" && item.price < query.minPrice) {
    return false
  }
  if (typeof query.maxPrice === "number" && item.price > query.maxPrice) {
    return false
  }
  if (query.availability === "available" && item.availableQuantity <= 0) {
    return false
  }
  if (query.availability === "unavailable" && item.availableQuantity > 0) {
    return false
  }
  return true
}

function sortEquipment(items: Equipment[], sort?: string) {
  const list = [...items]
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price)
    case "price-desc":
      return list.sort((a, b) => b.price - a.price)
    case "name-asc":
      return list.sort((a, b) => a.name.localeCompare(b.name))
    case "rating":
      return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    default:
      return list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }
}

function paginate<T>(items: T[], page = 1, limit = 9): Paginated<T> {
  const total = items.length
  const pages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(Math.max(1, page), pages)
  const start = (safePage - 1) * limit
  return {
    data: items.slice(start, start + limit),
    total,
    page: safePage,
    pages,
    limit,
  }
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

function lastMonths(count: number) {
  const months: { key: string; label: string }[] = []
  const now = new Date()
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1)
    months.push({
      key: monthKey(date),
      label: date.toLocaleDateString("en-US", { month: "short" }),
    })
  }
  return months
}

function adminAnalytics(db: DemoDB): AdminAnalytics {
  const paid = db.bookings.filter((booking) => booking.paymentStatus === "paid")
  const months = lastMonths(6)
  return {
    totals: {
      users: db.users.length,
      customers: db.users.filter((user) => user.role === "customer").length,
      owners: db.users.filter((user) => user.role === "owner").length,
      equipment: db.equipment.length,
      pendingEquipment: db.equipment.filter((item) => item.status === "pending")
        .length,
      bookings: db.bookings.length,
      activeRentals: db.bookings.filter((booking) =>
        ["confirmed", "ongoing"].includes(booking.bookingStatus),
      ).length,
      completedRentals: db.bookings.filter(
        (booking) => booking.bookingStatus === "completed",
      ).length,
      revenue: round2(paid.reduce((sum, booking) => sum + booking.totalAmount, 0)),
    },
    monthly: months.map((month) => {
      const inMonth = paid.filter(
        (booking) =>
          monthKey(new Date(booking.paidAt ?? booking.createdAt)) === month.key,
      )
      return {
        month: month.label,
        bookings: inMonth.length,
        revenue: round2(inMonth.reduce((sum, b) => sum + b.totalAmount, 0)),
      }
    }),
    categories: Object.entries(
      db.equipment.reduce<Record<string, number>>((acc, item) => {
        acc[item.category] = (acc[item.category] ?? 0) + 1
        return acc
      }, {}),
    ).map(([name, count]) => ({ name: name.replace(" Equipment", ""), count })),
    bookingStatus: Object.entries(
      db.bookings.reduce<Record<string, number>>((acc, booking) => {
        acc[booking.bookingStatus] = (acc[booking.bookingStatus] ?? 0) + 1
        return acc
      }, {}),
    ).map(([name, value]) => ({ name, value })),
  }
}

function ownerAnalytics(db: DemoDB, userId: string): OwnerAnalytics {
  const mine = db.equipment.filter((item) => item.owner._id === userId)
  const mineIds = new Set(mine.map((item) => item._id))
  const bookings = db.bookings.filter((booking) =>
    mineIds.has(booking.equipment._id),
  )
  const paid = bookings.filter((booking) => booking.paymentStatus === "paid")
  const months = lastMonths(6)
  const earningsByEquipment = new Map<string, { rentals: number; earnings: number }>()

  paid.forEach((booking) => {
    const entry = earningsByEquipment.get(booking.equipment._id) ?? {
      rentals: 0,
      earnings: 0,
    }
    entry.rentals += 1
    entry.earnings = round2(entry.earnings + booking.subtotal)
    earningsByEquipment.set(booking.equipment._id, entry)
  })

  return {
    totals: {
      equipment: mine.length,
      approvedEquipment: mine.filter((item) => item.status === "approved").length,
      pendingEquipment: mine.filter((item) => item.status === "pending").length,
      bookings: bookings.length,
      activeRentals: bookings.filter((booking) =>
        ["confirmed", "ongoing"].includes(booking.bookingStatus),
      ).length,
      completedRentals: bookings.filter(
        (booking) => booking.bookingStatus === "completed",
      ).length,
      earnings: round2(paid.reduce((sum, booking) => sum + booking.subtotal, 0)),
    },
    monthly: months.map((month) => {
      const inMonth = paid.filter(
        (booking) =>
          monthKey(new Date(booking.paidAt ?? booking.createdAt)) === month.key,
      )
      return {
        month: month.label,
        bookings: inMonth.length,
        earnings: round2(inMonth.reduce((sum, booking) => sum + booking.subtotal, 0)),
      }
    }),
    topEquipment: mine
      .map((item) => ({
        name: item.name,
        rentals: earningsByEquipment.get(item._id)?.rentals ?? 0,
        earnings: earningsByEquipment.get(item._id)?.earnings ?? 0,
      }))
      .sort((a, b) => b.earnings - a.earnings)
      .slice(0, 5),
    bookingStatus: Object.entries(
      bookings.reduce<Record<string, number>>((acc, booking) => {
        acc[booking.bookingStatus] = (acc[booking.bookingStatus] ?? 0) + 1
        return acc
      }, {}),
    ).map(([name, value]) => ({ name, value })),
  }
}

export interface DemoRequestOptions {
  method: string
  path: string
  body?: unknown
  query?: Record<string, string | number | undefined>
  token?: string | null
}

export function demoRequest<T>({
  method,
  path,
  body,
  query = {},
  token = null,
}: DemoRequestOptions): T {
  const db = read()
  const [resource, ...segments] = path.replace(/^\/+/, "").split("/")

  if (resource === "auth") {
    if (segments[0] === "login" && method === "POST") {
      const { email, password } = body as { email: string; password: string }
      const user = db.users.find(
        (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
      )
      if (!user || user.password !== password) {
        throw new DemoApiError("Incorrect email or password", 401)
      }
      return { token: makeDemoToken(user), user: publicUser(user) } as T
    }

    if (segments[0] === "register" && method === "POST") {
      const payload = body as {
        name: string
        email: string
        password: string
        photoURL?: string
        role?: Role
      }
      const exists = db.users.some(
        (item) => item.email.toLowerCase() === payload.email.trim().toLowerCase(),
      )
      if (exists) {
        throw new DemoApiError("An account with that email already exists", 409)
      }
      const user: DemoUser = {
        _id: nextId(db, "usr"),
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        role: payload.role === "owner" ? "owner" : "customer",
        photoURL: payload.photoURL ?? "",
        createdAt: new Date().toISOString(),
      }
      db.users.push(user)
      write(db)
      return { token: makeDemoToken(user), user: publicUser(user) } as T
    }

    if (segments[0] === "me" && method === "GET") {
      return { user: publicUser(currentUser(db, token)) } as T
    }
  }

  if (resource === "users") {
    if (segments.length === 0 && method === "GET") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      return { data: db.users.map(publicUser) } as T
    }

    if (
      (segments[0] === "profile" || segments[0] === "me") &&
      method === "PATCH"
    ) {
      const user = currentUser(db, token)
      const payload = body as ProfileInput
      user.name = payload.name?.trim() || user.name
      user.photoURL = payload.photoURL ?? user.photoURL
      user.phone = payload.phone
      user.address = payload.address
      db.equipment.forEach((item) => {
        if (item.owner._id === user._id) {
          item.owner.name = user.name
          item.owner.phone = user.phone
          item.owner.photoURL = user.photoURL
        }
      })
      db.bookings.forEach((booking) => {
        if (booking.owner._id === user._id) {
          booking.owner.name = user.name
          booking.owner.phone = user.phone
        }
        if (booking.customer._id === user._id) {
          booking.customer.name = user.name
          booking.customer.phone = user.phone
        }
      })
      write(db)
      return { user: publicUser(user) } as T
    }

    if (segments[0] === "me" && method === "DELETE") {
      const user = currentUser(db, token)
      db.users = db.users.filter((item) => item._id !== user._id)
      write(db)
      return { success: true } as T
    }

    const userId = segments[0]
    const target = db.users.find((item) => item._id === userId)
    if (!target) throw new DemoApiError("User not found", 404)

    if (segments[1] === "role" && method === "PATCH") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      const { role } = body as { role: Role }
      if (!["customer", "owner", "admin"].includes(role)) {
        throw new DemoApiError("Invalid role", 400)
      }
      target.role = role
      write(db)
      return { user: publicUser(target) } as T
    }

    if (segments.length === 1 && method === "DELETE") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      db.users = db.users.filter((item) => item._id !== userId)
      write(db)
      return { success: true } as T
    }
  }

  if (resource === "equipment") {
    if (segments.length === 0 && method === "GET") {
      const items = db.equipment.filter(
        (item) =>
          item.status === "approved" &&
          matchesQuery(item, query as EquipmentQuery),
      )
      return paginate(
        sortEquipment(items, query.sort as string | undefined),
        Number(query.page) || 1,
        Number(query.limit) || 9,
      ) as T
    }

    if (segments[0] === "featured" && method === "GET") {
      const limit = Number(query.limit) || 6
      return {
        data: db.equipment
          .filter((item) => item.status === "approved")
          .sort((a, b) => Number(b.featured) - Number(a.featured))
          .slice(0, limit),
      } as T
    }

    if (
      (segments[0] === "mine" ||
        (segments[0] === "owner" && segments[1] === "my")) &&
      method === "GET"
    ) {
      const user = currentUser(db, token)
      requireRole(user, ["owner", "admin"])
      return {
        data: db.equipment
          .filter((item) => item.owner._id === user._id)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
      } as T
    }

    if (segments[0] === "admin" && method === "GET") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      const status = query.status as string | undefined
      return {
        data: db.equipment
          .filter((item) => !status || status === "all" || item.status === status)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
      } as T
    }

    if (segments.length === 0 && method === "POST") {
      const user = currentUser(db, token)
      requireRole(user, ["owner", "admin"])
      const payload = body as CreateEquipmentInput
      const item: Equipment = {
        _id: nextId(db, "eq"),
        ...payload,
        price: Number(payload.price),
        quantity: Number(payload.quantity),
        availableQuantity: Number(payload.quantity),
        status: "pending",
        featured: false,
        rating: 0,
        reviewCount: 0,
        owner: {
          _id: user._id,
          name: user.name,
          email: user.email,
          photoURL: user.photoURL,
          phone: user.phone,
        },
        createdAt: new Date().toISOString(),
      }
      db.equipment.unshift(item)
      write(db)
      return { data: item } as T
    }

    const equipmentId = segments[0]
    const item = db.equipment.find((entry) => entry._id === equipmentId)
    if (!item) throw new DemoApiError("Equipment not found", 404)

    if (segments[1] === "status" && method === "PATCH") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      const { status } = body as { status: Equipment["status"] }
      item.status = status
      item.updatedAt = new Date().toISOString()
      write(db)
      return { data: item } as T
    }

    if (segments.length === 1 && method === "GET") {
      if (item.status !== "approved") {
        const user = token ? currentUser(db, token) : null
        const allowed =
          user && (user.role === "admin" || user._id === item.owner._id)
        if (!allowed) throw new DemoApiError("Equipment not found", 404)
      }
      return { data: item } as T
    }

    if (segments.length === 1 && method === "PATCH") {
      const user = currentUser(db, token)
      const isOwner = item.owner._id === user._id
      if (!isOwner && user.role !== "admin") {
        throw new DemoApiError("You can only edit your own listings", 403)
      }
      const payload = body as Partial<CreateEquipmentInput>
      Object.assign(item, {
        ...payload,
        quantity: payload.quantity ? Number(payload.quantity) : item.quantity,
        price: payload.price ? Number(payload.price) : item.price,
        updatedAt: new Date().toISOString(),
      })
      if (payload.quantity) {
        const reserved = Math.max(0, item.quantity - item.availableQuantity)
        item.availableQuantity = Math.max(0, Number(payload.quantity) - reserved)
      }
      write(db)
      return { data: item } as T
    }

    if (segments.length === 1 && method === "DELETE") {
      const user = currentUser(db, token)
      const isOwner = item.owner._id === user._id
      if (!isOwner && user.role !== "admin") {
        throw new DemoApiError("You can only delete your own listings", 403)
      }
      db.equipment = db.equipment.filter((entry) => entry._id !== equipmentId)
      write(db)
      return { success: true } as T
    }
  }

  if (resource === "favorites") {
    if (segments.length === 0 && method === "GET") {
      const user = currentUser(db, token)
      const favorites = db.favorites.filter((entry) => entry.userId === user._id)
      return {
        data: favorites
          .map((entry) => db.equipment.find((item) => item._id === entry.equipmentId))
          .filter((item): item is Equipment => Boolean(item)),
      } as T
    }

    if (segments.length === 0 && method === "POST") {
      const user = currentUser(db, token)
      const equipmentId = String((body as { equipmentId?: string })?.equipmentId ?? "")
      if (!db.equipment.some((item) => item._id === equipmentId)) {
        throw new DemoApiError("Equipment not found", 404)
      }
      if (
        !db.favorites.some(
          (entry) =>
            entry.userId === user._id && entry.equipmentId === equipmentId,
        )
      ) {
        db.favorites.push({
          userId: user._id,
          equipmentId,
          createdAt: new Date().toISOString(),
        })
      }
      write(db)
      return { success: true } as T
    }

    if (segments.length === 1 && method === "POST") {
      const user = currentUser(db, token)
      const equipmentId = segments[0]
      if (!db.equipment.some((item) => item._id === equipmentId)) {
        throw new DemoApiError("Equipment not found", 404)
      }
      if (
        !db.favorites.some(
          (entry) =>
            entry.userId === user._id && entry.equipmentId === equipmentId,
        )
      ) {
        db.favorites.push({
          userId: user._id,
          equipmentId,
          createdAt: new Date().toISOString(),
        })
      }
      write(db)
      return { success: true } as T
    }

    if (segments.length === 1 && method === "DELETE") {
      const user = currentUser(db, token)
      db.favorites = db.favorites.filter(
        (entry) =>
          !(entry.userId === user._id && entry.equipmentId === segments[0]),
      )
      write(db)
      return { success: true } as T
    }
  }

  if (resource === "bookings") {
    if (segments.length === 0 && method === "POST") {
      const user = currentUser(db, token)
      const payload = body as CreateBookingInput
      const item = db.equipment.find((entry) => entry._id === payload.equipmentId)
      if (!item) throw new DemoApiError("Equipment not found", 404)
      if (item.status !== "approved") {
        throw new DemoApiError("This equipment is not available to book", 400)
      }
      const quantity = Number(payload.quantity)
      if (!quantity || quantity < 1) {
        throw new DemoApiError("Choose at least one unit", 400)
      }
      if (quantity > item.availableQuantity) {
        throw new DemoApiError(
          `Only ${item.availableQuantity} unit(s) available for those dates`,
          409,
        )
      }
      if (new Date(payload.endDate) <= new Date(payload.startDate)) {
        throw new DemoApiError("End date must be after the start date", 400)
      }
      const units = computeUnits(payload.startDate, payload.endDate, item.rentalType)
      const subtotal = round2(item.price * units * quantity)
      const serviceFee = round2(subtotal * SERVICE_FEE_RATE)
      const booking: Booking = {
        _id: nextId(db, "bk"),
        customer: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          photoURL: user.photoURL,
        },
        owner: item.owner,
        equipment: {
          _id: item._id,
          name: item.name,
          image: item.image,
          category: item.category,
          price: item.price,
          rentalType: item.rentalType,
          location: item.location,
        },
        startDate: payload.startDate,
        endDate: payload.endDate,
        quantity,
        units,
        unitPrice: item.price,
        subtotal,
        serviceFee,
        totalAmount: round2(subtotal + serviceFee),
        contactNumber: payload.contactNumber,
        deliveryAddress: payload.deliveryAddress,
        notes: payload.notes,
        paymentStatus: "unpaid",
        bookingStatus: "pending",
        createdAt: new Date().toISOString(),
      }
      item.availableQuantity = Math.max(0, item.availableQuantity - quantity)
      db.bookings.unshift(booking)
      write(db)
      return { data: booking } as T
    }

    if (segments[0] === "my" && method === "GET") {
      const user = currentUser(db, token)
      return {
        data: db.bookings
          .filter((booking) => booking.customer._id === user._id)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
      } as T
    }

    if (segments[0] === "owner" && method === "GET") {
      const user = currentUser(db, token)
      requireRole(user, ["owner", "admin"])
      return {
        data: db.bookings
          .filter((booking) => booking.owner._id === user._id)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
      } as T
    }

    if (segments.length === 0 && method === "GET") {
      const user = currentUser(db, token)
      requireRole(user, ["admin"])
      return { data: db.bookings } as T
    }

    const booking = db.bookings.find((item) => item._id === segments[0])
    if (!booking) throw new DemoApiError("Booking not found", 404)

    if (segments.length === 1 && method === "GET") {
      const user = currentUser(db, token)
      const allowed =
        user.role === "admin" ||
        booking.customer._id === user._id ||
        booking.owner._id === user._id
      if (!allowed) throw new DemoApiError("Not permitted", 403)
      return { data: booking } as T
    }

    if (segments[1] === "status" && method === "PATCH") {
      const user = currentUser(db, token)
      const allowed =
        user.role === "admin" ||
        booking.owner._id === user._id ||
        booking.customer._id === user._id
      if (!allowed) throw new DemoApiError("Not permitted", 403)
      const { bookingStatus } = body as { bookingStatus: BookingStatus }
      if (
        booking.customer._id === user._id &&
        user.role === "customer" &&
        bookingStatus !== "cancelled"
      ) {
        throw new DemoApiError("Customers can only cancel a booking", 403)
      }
      const previous = booking.bookingStatus
      booking.bookingStatus = bookingStatus
      if (
        ["completed", "cancelled"].includes(bookingStatus) &&
        !["completed", "cancelled"].includes(previous)
      ) {
        const item = db.equipment.find(
          (entry) => entry._id === booking.equipment._id,
        )
        if (item) {
          item.availableQuantity = Math.min(
            item.quantity,
            item.availableQuantity + booking.quantity,
          )
        }
      }
      write(db)
      return { data: booking } as T
    }
  }

  if (resource === "payments") {
    if (segments[0] === "create-checkout-session" && method === "POST") {
      const user = currentUser(db, token)
      const { bookingId } = body as { bookingId: string }
      const booking = db.bookings.find((item) => item._id === bookingId)
      if (!booking) throw new DemoApiError("Booking not found", 404)
      if (booking.customer._id !== user._id) {
        throw new DemoApiError("Not permitted", 403)
      }
      return {
        url: `/payment/success?demo=1&booking_id=${booking._id}&session_id=demo_session_${booking._id}`,
      } as T
    }

    if (segments[0] === "verify" && method === "GET") {
      const user = currentUser(db, token)
      const bookingId = String(query.booking_id ?? "")
      const booking = db.bookings.find((item) => item._id === bookingId)
      if (!booking) throw new DemoApiError("Booking not found", 404)
      if (booking.customer._id !== user._id) {
        throw new DemoApiError("Not permitted", 403)
      }
      if (booking.paymentStatus !== "paid") {
        booking.paymentStatus = "paid"
        booking.bookingStatus = "confirmed"
        booking.transactionId = String(query.session_id ?? "demo_session")
        booking.paidAt = new Date().toISOString()
        write(db)
      }
      return { data: booking } as T
    }
  }

  if (resource === "analytics") {
    const user = currentUser(db, token)
    if (segments[0] === "admin") {
      requireRole(user, ["admin"])
      return adminAnalytics(db) as T
    }
    if (segments[0] === "owner") {
      requireRole(user, ["owner", "admin"])
      return ownerAnalytics(db, user._id) as T
    }
  }

  throw new DemoApiError(`Demo route not found: ${method} ${path}`, 404)
}

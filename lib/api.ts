import {
  normalizeAdminAnalytics,
  normalizeAuthResponse,
  normalizeBooking,
  normalizeBookingList,
  normalizeCheckout,
  normalizeEquipment,
  normalizeEquipmentList,
  normalizeFavoriteList,
  normalizeMe,
  normalizeOwnerAnalytics,
  normalizePaginatedEquipment,
  normalizeUserList,
  normalizeVerify,
  toEquipmentPayload,
} from "./adapters"
import { demoRequest, DemoApiError } from "./demo/api"
import { getToken } from "./session"
import type {
  AdminAnalytics,
  AuthResponse,
  Booking,
  BookingStatus,
  CreateBookingInput,
  CreateEquipmentInput,
  Equipment,
  EquipmentQuery,
  EquipmentStatus,
  LoginInput,
  OwnerAnalytics,
  Paginated,
  ProfileInput,
  RegisterInput,
  Role,
  User,
} from "./types"

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 500) {
    super(message)
    this.status = status
  }
}

const RAW_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "")
export const API_BASE = RAW_BASE
export const DEMO_MODE = !RAW_BASE

export const GOOGLE_AUTH_URL =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ||
  (RAW_BASE ? `${RAW_BASE}/auth/google` : "")

type QueryValue = string | number | boolean | undefined | null

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  query?: Record<string, QueryValue>
  auth?: boolean
}

function buildQuery(query?: Record<string, QueryValue>) {
  if (!query) return ""
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return
    params.set(key, String(value))
  })
  const serialized = params.toString()
  return serialized ? `?${serialized}` : ""
}

/** Unwrap the API's `{ success, message, data }` envelope. */
function unwrap(payload: unknown): unknown {
  if (payload && typeof payload === "object" && "data" in payload) {
    const data = (payload as { data: unknown }).data
    if (data !== undefined && data !== null) return data
  }
  return payload
}

function notifyUnauthorized() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("rigrent:unauthorized"))
  }
}

async function request<T>(
  path: string,
  { method = "GET", body, query, auth = true }: RequestOptions = {},
): Promise<T> {
  const token = auth ? getToken() : null

  if (DEMO_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 220))
    try {
      return demoRequest<T>({
        method,
        path,
        body,
        query: query
          ? (Object.fromEntries(
              Object.entries(query).filter(
                ([, value]) => value !== undefined && value !== null,
              ),
            ) as Record<string, string | number | undefined>)
          : {},
        token,
      })
    } catch (error) {
      if (error instanceof DemoApiError) {
        if (error.status === 401 && token) notifyUnauthorized()
        throw new ApiError(error.message, error.status)
      }
      throw error
    }
  }

  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    })
  } catch {
    throw new ApiError(
      "We could not reach the RigRent API. Please check your connection and try again.",
      0,
    )
  }

  const text = await response.text()
  let payload: unknown = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = text
    }
  }

  if (!response.ok) {
    const message =
      extractMessage(payload) || "Something went wrong. Please try again."
    if (response.status === 401) notifyUnauthorized()
    throw new ApiError(message, response.status)
  }

  return payload as T
}

function extractMessage(payload: unknown): string {
  if (typeof payload === "string") return payload.trim()
  if (payload && typeof payload === "object" && "message" in payload) {
    return String((payload as { message: unknown }).message ?? "")
  }
  return ""
}

const LIST_LIMIT = 100

export const api = {
  auth: {
    login: (input: LoginInput) =>
      request<unknown>("/auth/login", {
        method: "POST",
        body: input,
        auth: false,
      }).then(normalizeAuthResponse),
    register: (input: RegisterInput) =>
      request<unknown>("/auth/register", {
        method: "POST",
        body: input,
        auth: false,
      }).then(normalizeAuthResponse),
    me: () => request<unknown>("/auth/me").then(normalizeMe),
    googleUrl: () => GOOGLE_AUTH_URL,
  },

  users: {
    list: () =>
      request<unknown>("/users", { query: { limit: LIST_LIMIT } }).then(
        (payload) => ({ data: normalizeUserList(unwrap(payload)) }),
      ),
    updateProfile: (input: ProfileInput) =>
      request<unknown>("/users/profile", {
        method: "PATCH",
        body: input,
      }).then(normalizeMe),
    updateRole: (id: string, role: Role) =>
      request<unknown>(`/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      }).then(normalizeMe),
    remove: (id: string) =>
      request<{ success: boolean }>(`/users/${id}`, { method: "DELETE" }),
  },

  equipment: {
    list: (query: EquipmentQuery = {}) =>
      request<unknown>("/equipment", {
        query: query as Record<string, QueryValue>,
        auth: false,
      }).then(normalizePaginatedEquipment) as Promise<Paginated<Equipment>>,
    featured: (limit = 6) =>
      request<unknown>("/equipment/featured", {
        query: { limit },
        auth: false,
      }).then((payload) => ({ data: normalizeEquipmentList(unwrap(payload)) })),
    get: (id: string) =>
      request<unknown>(`/equipment/${id}`, { auth: false }).then((payload) => ({
        data: normalizeEquipment(unwrap(payload)),
      })),
    mine: () =>
      request<unknown>("/equipment/owner/my", {
        query: { limit: LIST_LIMIT },
      }).then((payload) => ({ data: normalizeEquipmentList(unwrap(payload)) })),
    all: (status?: EquipmentStatus | "all") =>
      request<unknown>("/equipment/admin/all", {
        query: { status: status ?? "all", limit: LIST_LIMIT },
      }).then((payload) => ({ data: normalizeEquipmentList(unwrap(payload)) })),
    create: (input: CreateEquipmentInput) =>
      request<unknown>("/equipment", {
        method: "POST",
        body: toEquipmentPayload(input),
      }).then((payload) => ({ data: normalizeEquipment(unwrap(payload)) })),
    update: (id: string, input: Partial<CreateEquipmentInput>) =>
      request<unknown>(`/equipment/${id}`, {
        method: "PATCH",
        body: toEquipmentPayload(input),
      }).then((payload) => ({ data: normalizeEquipment(unwrap(payload)) })),
    remove: (id: string) =>
      request<{ success: boolean }>(`/equipment/${id}`, { method: "DELETE" }),
    setStatus: (id: string, status: EquipmentStatus) =>
      request<unknown>(`/equipment/${id}/status`, {
        method: "PATCH",
        body: { status },
      }).then((payload) => ({ data: normalizeEquipment(unwrap(payload)) })),
  },

  favorites: {
    list: () =>
      request<unknown>("/favorites").then((payload) => ({
        data: normalizeFavoriteList(unwrap(payload)),
      })),
    add: (id: string) =>
      request<{ success: boolean }>("/favorites", {
        method: "POST",
        body: { equipmentId: id },
      }),
    remove: (id: string) =>
      request<{ success: boolean }>(`/favorites/${id}`, { method: "DELETE" }),
  },

  bookings: {
    create: (input: CreateBookingInput) =>
      request<unknown>("/bookings", {
        method: "POST",
        body: input,
      }).then((payload) => ({ data: normalizeBooking(unwrap(payload)) })),
    my: () =>
      request<unknown>("/bookings/my", {
        query: { limit: LIST_LIMIT },
      }).then((payload) => ({ data: normalizeBookingList(unwrap(payload)) })),
    get: (id: string) =>
      request<unknown>(`/bookings/${id}`).then((payload) => ({
        data: normalizeBooking(unwrap(payload)),
      })),
    owner: () =>
      request<unknown>("/bookings/owner", {
        query: { limit: LIST_LIMIT },
      }).then((payload) => ({ data: normalizeBookingList(unwrap(payload)) })),
    all: () =>
      request<unknown>("/bookings", {
        query: { limit: LIST_LIMIT },
      }).then((payload) => ({ data: normalizeBookingList(unwrap(payload)) })),
    setStatus: (id: string, bookingStatus: BookingStatus) =>
      request<unknown>(`/bookings/${id}/status`, {
        method: "PATCH",
        body: { status: bookingStatus, bookingStatus },
      }).then((payload) => ({ data: normalizeBooking(unwrap(payload)) })),
  },

  payments: {
    checkout: (bookingId: string) =>
      request<unknown>("/payments/create-checkout-session", {
        method: "POST",
        body: { bookingId },
      }).then(normalizeCheckout),
    verify: (bookingId: string, sessionId: string) =>
      request<unknown>("/payments/verify", {
        query: { booking_id: bookingId, session_id: sessionId },
      }).then(normalizeVerify),
  },

  analytics: {
    admin: () =>
      request<unknown>("/analytics/admin").then(
        normalizeAdminAnalytics,
      ) as Promise<AdminAnalytics>,
    owner: () =>
      request<unknown>("/analytics/owner").then(
        normalizeOwnerAnalytics,
      ) as Promise<OwnerAnalytics>,
  },
}

export type { LoginInput, RegisterInput }

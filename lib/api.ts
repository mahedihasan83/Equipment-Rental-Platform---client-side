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

export const api = {
  auth: {
    login: (input: LoginInput) =>
      request<AuthResponse>("/auth/login", {
        method: "POST",
        body: input,
        auth: false,
      }),
    register: (input: RegisterInput) =>
      request<AuthResponse>("/auth/register", {
        method: "POST",
        body: input,
        auth: false,
      }),
    me: () => request<{ user: User }>("/auth/me"),
    googleUrl: () => GOOGLE_AUTH_URL,
  },

  users: {
    list: () => request<{ data: User[] }>("/users"),
    updateProfile: (input: ProfileInput) =>
      request<{ user: User }>("/users/me", { method: "PATCH", body: input }),
    updateRole: (id: string, role: Role) =>
      request<{ user: User }>(`/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      }),
    remove: (id: string) =>
      request<{ success: boolean }>(`/users/${id}`, { method: "DELETE" }),
  },

  equipment: {
    list: (query: EquipmentQuery = {}) =>
      request<Paginated<Equipment>>("/equipment", {
        query: query as Record<string, QueryValue>,
        auth: false,
      }),
    featured: (limit = 6) =>
      request<{ data: Equipment[] }>("/equipment/featured", {
        query: { limit },
        auth: false,
      }),
    get: (id: string) =>
      request<{ data: Equipment }>(`/equipment/${id}`, { auth: false }),
    mine: () => request<{ data: Equipment[] }>("/equipment/mine"),
    all: (status?: EquipmentStatus | "all") =>
      request<{ data: Equipment[] }>("/equipment/admin", {
        query: { status: status ?? "all" },
      }),
    create: (input: CreateEquipmentInput) =>
      request<{ data: Equipment }>("/equipment", {
        method: "POST",
        body: input,
      }),
    update: (id: string, input: Partial<CreateEquipmentInput>) =>
      request<{ data: Equipment }>(`/equipment/${id}`, {
        method: "PATCH",
        body: input,
      }),
    remove: (id: string) =>
      request<{ success: boolean }>(`/equipment/${id}`, { method: "DELETE" }),
    setStatus: (id: string, status: EquipmentStatus) =>
      request<{ data: Equipment }>(`/equipment/${id}/status`, {
        method: "PATCH",
        body: { status },
      }),
  },

  favorites: {
    list: () => request<{ data: Equipment[] }>("/favorites"),
    add: (id: string) =>
      request<{ success: boolean }>(`/favorites/${id}`, { method: "POST" }),
    remove: (id: string) =>
      request<{ success: boolean }>(`/favorites/${id}`, { method: "DELETE" }),
  },

  bookings: {
    create: (input: CreateBookingInput) =>
      request<{ data: Booking }>("/bookings", {
        method: "POST",
        body: input,
      }),
    my: () => request<{ data: Booking[] }>("/bookings/my"),
    owner: () => request<{ data: Booking[] }>("/bookings/owner"),
    all: () => request<{ data: Booking[] }>("/bookings"),
    setStatus: (id: string, bookingStatus: BookingStatus) =>
      request<{ data: Booking }>(`/bookings/${id}/status`, {
        method: "PATCH",
        body: { bookingStatus },
      }),
  },

  payments: {
    checkout: (bookingId: string) =>
      request<{ url: string }>("/payments/create-checkout-session", {
        method: "POST",
        body: { bookingId },
      }),
    verify: (bookingId: string, sessionId: string) =>
      request<{ data: Booking }>("/payments/verify", {
        query: { booking_id: bookingId, session_id: sessionId },
      }),
  },

  analytics: {
    admin: () => request<AdminAnalytics>("/analytics/admin"),
    owner: () => request<OwnerAnalytics>("/analytics/owner"),
  },
}

export type { LoginInput, RegisterInput }

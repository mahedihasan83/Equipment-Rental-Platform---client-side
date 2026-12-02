import { TOKEN_COOKIE } from "./constants"
import type { Role, User } from "./types"

const USER_KEY = "rigrent_user"
const MAX_AGE = 60 * 60 * 24 * 7

export interface TokenPayload {
  sub: string
  role: Role
  exp: number
  iat?: number
}

function isBrowser() {
  return typeof window !== "undefined"
}

export function getToken(): string | null {
  if (!isBrowser()) return null
  const local = window.localStorage.getItem(TOKEN_COOKIE)
  if (local) return local
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${TOKEN_COOKIE}=`))
  return match ? decodeURIComponent(match.slice(TOKEN_COOKIE.length + 1)) : null
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    const payload = token.split(".")[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/")
    const json = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(""),
    )
    return JSON.parse(json) as TokenPayload
  } catch {
    return null
  }
}

export function isTokenValid(token: string | null): boolean {
  if (!token) return false
  const payload = decodeToken(token)
  if (!payload?.exp) return false
  return payload.exp * 1000 > Date.now() + 15_000
}

export function saveToken(token: string) {
  if (!isBrowser()) return
  window.localStorage.setItem(TOKEN_COOKIE, token)
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`
}

export function saveSession(token: string, user: User) {
  if (!isBrowser()) return
  saveToken(token)
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  if (!isBrowser()) return
  window.localStorage.removeItem(TOKEN_COOKIE)
  window.localStorage.removeItem(USER_KEY)
  document.cookie = `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}

export function readCachedUser(): User | null {
  if (!isBrowser()) return null
  const raw = window.localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function cacheUser(user: User) {
  if (!isBrowser()) return
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
}

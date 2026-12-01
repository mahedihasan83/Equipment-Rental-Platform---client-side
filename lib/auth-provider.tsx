"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { api, ApiError } from "@/lib/api"
import {
  cacheUser,
  clearSession,
  getToken,
  isTokenValid,
  readCachedUser,
  saveSession,
} from "@/lib/session"
import type { LoginInput, RegisterInput, Role, User } from "@/lib/types"
import { validateEmail, validatePassword } from "@/lib/validation"

type AuthStatus = "loading" | "authenticated" | "guest"

interface AuthContextValue {
  user: User | null
  status: AuthStatus
  login: (input: LoginInput) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  logout: () => void
  refresh: () => Promise<void>
  setUser: (user: User) => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = React.useState<User | null>(null)
  const [status, setStatus] = React.useState<AuthStatus>("loading")

  const setUser = React.useCallback((next: User) => {
    setUserState(next)
    cacheUser(next)
    setStatus("authenticated")
  }, [])

  const logout = React.useCallback(() => {
    clearSession()
    setUserState(null)
    setStatus("guest")
  }, [])

  React.useEffect(() => {
    let cancelled = false

    async function hydrate() {
      const token = getToken()
      if (!token || !isTokenValid(token)) {
        clearSession()
        if (!cancelled) setStatus("guest")
        return
      }

      const cached = readCachedUser()
      if (cached && !cancelled) setUserState(cached)

      try {
        const { user: fresh } = await api.auth.me()
        if (cancelled) return
        setUserState(fresh)
        cacheUser(fresh)
        setStatus("authenticated")
      } catch (error) {
        if (cancelled) return
        // Keep the cached session when the API is simply unreachable so that a
        // refresh never bounces a signed-in user back to the login screen.
        if (error instanceof ApiError && (error.status === 0 || error.status >= 500)) {
          if (cached) {
            setUserState(cached)
            setStatus("authenticated")
          } else {
            setStatus("guest")
          }
          return
        }
        clearSession()
        setUserState(null)
        setStatus("guest")
      }
    }

    hydrate()
    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => {
    function onUnauthorized() {
      if (getToken()) {
        clearSession()
        setUserState(null)
        setStatus("guest")
      }
    }
    window.addEventListener("rigrent:unauthorized", onUnauthorized)
    return () => window.removeEventListener("rigrent:unauthorized", onUnauthorized)
  }, [])

  const login = React.useCallback(
    async (input: LoginInput) => {
      if (!validateEmail(input.email)) {
        throw new Error("Enter a valid email address")
      }
      if (!input.password) {
        throw new Error("Enter your password")
      }
      const response = await api.auth.login(input)
      saveSession(response.token, response.user)
      setUser(response.user)
      toast.success(`Welcome back, ${response.user.name.split(" ")[0]}`)
      return response.user
    },
    [setUser],
  )

  const register = React.useCallback(
    async (input: RegisterInput) => {
      if (!input.name.trim()) throw new Error("Enter your full name")
      if (!validateEmail(input.email)) {
        throw new Error("Enter a valid email address")
      }
      const passwordError = validatePassword(input.password)
      if (passwordError) throw new Error(passwordError)
      const response = await api.auth.register(input)
      saveSession(response.token, response.user)
      setUser(response.user)
      toast.success("Your RigRent account is ready")
      return response.user
    },
    [setUser],
  )

  const refresh = React.useCallback(async () => {
    try {
      const { user: fresh } = await api.auth.me()
      setUser(fresh)
      setStatus("authenticated")
    } catch {
      // Keep the current session; /auth/me failures are handled by the API layer.
    }
  }, [setUser])

  const value = React.useMemo(
    () => ({ user, status, login, register, logout, refresh, setUser }),
    [user, status, login, register, logout, refresh, setUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>")
  }
  return context
}

export function useRequireAuth(roles?: Role[]) {
  const { user, status } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [status, router, pathname])

  const authorized =
    status === "authenticated" &&
    !!user &&
    (!roles || roles.includes(user.role))

  return { user, status, authorized, loading: status === "loading" }
}

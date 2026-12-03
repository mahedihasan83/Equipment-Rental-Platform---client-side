"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, Copy, Eye, EyeOff, KeyRound, Mail } from "lucide-react"
import { toast } from "sonner"

import { GoogleButton } from "@/components/auth/google-button"
import { ActionButton } from "@/components/ui/action"
import { Spinner } from "@/components/ui/spinner"
import { DEMO_MODE, GOOGLE_AUTH_URL } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { SITE } from "@/lib/constants"

const demoAccounts = DEMO_MODE
  ? [
      { label: "Customer", email: "customer@rigrent.app", password: "Customer@123" },
      { label: "Owner", email: "marcus@rigrent.app", password: "Owner@123" },
      { label: "Admin", email: "admin@rigrent.app", password: "Admin@123" },
    ]
  : [
      {
        label: "Customer",
        email: "customer@equipmentrental.com",
        password: "Customer@123",
      },
      {
        label: "Owner",
        email: "owner@equipmentrental.com",
        password: "Owner@123",
      },
      {
        label: "Admin",
        email: "admin@equipmentrental.com",
        password: "Admin@123",
      },
    ]

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()

  const redirect = searchParams.get("redirect") || "/dashboard"
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    try {
      await login({ email, password })
      router.replace(redirect)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign you in")
    } finally {
      setLoading(false)
    }
  }

  function handleGoogle() {
    if (!GOOGLE_AUTH_URL) {
      toast.info("Google sign-in needs the API configured", {
        description:
          "Set NEXT_PUBLIC_API_URL to your Express server, or use one of the demo accounts below.",
      })
      return
    }
    window.location.href = `${GOOGLE_AUTH_URL}?redirect=${encodeURIComponent(`${SITE.url}/auth/callback`)}`
  }

  async function copyCredentials(account: (typeof demoAccounts)[number]) {
    try {
      await navigator.clipboard.writeText(
        `${account.email}\n${account.password}`,
      )
      toast.success(`${account.label} credentials copied`, {
        description: "Paste them into the form, then press sign in.",
      })
    } catch {
      toast.error("Could not copy — select the text manually")
    }
  }

  return (
    <div>
      <p className="eyebrow eyebrow-dot">Welcome back</p>
      <h1 className="mt-3 font-display text-[2.1rem] leading-tight font-semibold tracking-tight">
        Sign in to {SITE.name}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick up where you left off — bookings, equipment and payouts.
      </p>

      <div className="mt-7">
        <GoogleButton label="Continue with Google" onClick={handleGoogle} />
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[0.58rem] tracking-[0.16em] text-muted-foreground uppercase">
          or with email
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              className="input-base pl-10"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="field-label">
              Password
            </label>
          </div>
          <div className="relative">
            <KeyRound className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className="input-base pr-11 pl-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <ActionButton
          type="submit"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          {loading ? <Spinner className="text-primary-foreground" /> : "Sign in"}
          {!loading && <ArrowRight className="size-4" />}
        </ActionButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to {SITE.name}?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/60 p-4">
        <p className="font-mono text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase">
          Demo accounts
        </p>
        <p className="mt-1.5 text-[0.72rem] text-muted-foreground">
          {DEMO_MODE
            ? "The client is running with seeded demo data. Copy an account below into the form, then press sign in."
            : "Seeded by the Express API (SEED_DEMO_DATA=true). Copy an account below into the form, then press sign in."}
        </p>
        <ul className="mt-3 space-y-2">
          {demoAccounts.map((account) => (
            <li
              key={account.email}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border/70 bg-background/60 px-3 py-2"
            >
              <span className="w-16 text-[0.7rem] font-semibold">
                {account.label}
              </span>
              <span className="font-mono text-[0.68rem] text-muted-foreground">
                {account.email}
              </span>
              <span className="font-mono text-[0.68rem] text-muted-foreground">
                {account.password}
              </span>
              <button
                type="button"
                onClick={() => copyCredentials(account)}
                className="ml-auto inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[0.64rem] font-semibold transition hover:border-primary/40 hover:bg-muted"
              >
                <Copy className="size-3" />
                Copy
              </button>
            </li>
          ))}
        </ul>
      </div>

      {!DEMO_MODE && (
        <p className="mt-6 text-center text-[0.66rem] text-muted-foreground">
          Google sign-up creates a customer account. Switch to an owner role from
          your profile at any time.
        </p>
      )}
    </div>
  )
}

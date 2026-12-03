"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImageIcon,
  KeyRound,
  Loader2,
  Mail,
  Upload,
  User,
} from "lucide-react"
import { toast } from "sonner"

import { GoogleButton } from "@/components/auth/google-button"
import { ActionButton } from "@/components/ui/action"
import { Avatar } from "@/components/ui/avatar"
import { Spinner } from "@/components/ui/spinner"
import { GOOGLE_AUTH_URL } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { SITE } from "@/lib/constants"
import { uploadToImgbb } from "@/lib/imgbb"
import type { Role } from "@/lib/types"
import { passwordChecks, validateEmail } from "@/lib/validation"
import { cn } from "@/lib/utils"

const roles: { value: Extract<Role, "customer" | "owner">; label: string; hint: string }[] = [
  { value: "customer", label: "I'm renting", hint: "Book equipment" },
  { value: "owner", label: "I'm listing", hint: "Earn from gear" },
]

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { register } = useAuth()

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [photoURL, setPhotoURL] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [role, setRole] = React.useState<"customer" | "owner">(
    searchParams.get("role") === "owner" ? "owner" : "customer",
  )
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)

  const checks = passwordChecks(password)
  const passwordValid = checks.every((check) => check.met)

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToImgbb(file)
      setPhotoURL(url)
      toast.success("Photo uploaded", {
        description: "The imgbb link was added to your profile.",
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error("Please enter your full name")
      return
    }
    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address")
      return
    }
    if (!passwordValid) {
      toast.error("Password does not meet the requirements", {
        description: checks.find((check) => !check.met)?.label,
      })
      return
    }

    setLoading(true)
    try {
      await register({ name, email, password, photoURL: photoURL.trim(), role })
      router.replace(role === "owner" ? "/dashboard/add-equipment" : "/dashboard")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create account")
    } finally {
      setLoading(false)
    }
  }

  function handleGoogle() {
    if (!GOOGLE_AUTH_URL) {
      toast.info("Google sign-up needs the API configured", {
        description:
          "Set NEXT_PUBLIC_API_URL to your Express server, or register with email below.",
      })
      return
    }
    window.location.href = `${GOOGLE_AUTH_URL}?redirect=${encodeURIComponent(`${SITE.url}/auth/callback`)}`
  }

  return (
    <div>
      <p className="eyebrow eyebrow-dot">Get started free</p>
      <h1 className="mt-3 font-display text-[2.1rem] leading-tight font-semibold tracking-tight">
        Create your {SITE.name} account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        One account for booking equipment or listing your own.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-border bg-muted/50 p-1">
        {roles.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setRole(option.value)}
            className={cn(
              "rounded-lg px-3 py-2.5 text-left transition",
              role === option.value
                ? "bg-card shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="block text-[0.78rem] font-semibold">{option.label}</span>
            <span className="block text-[0.62rem] text-muted-foreground">
              {option.hint}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <GoogleButton label="Sign up with Google" onClick={handleGoogle} />
        <p className="mt-2 text-center text-[0.62rem] text-muted-foreground">
          Google accounts are created with the customer role.
        </p>
      </div>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[0.58rem] tracking-[0.16em] text-muted-foreground uppercase">
          or with email
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label htmlFor="name" className="field-label">
            Full name
          </label>
          <div className="relative">
            <User className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Jordan Blake"
              autoComplete="name"
              className="input-base pl-10"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              className="input-base pl-10"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="photo" className="field-label">
            Photo <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <div className="flex items-center gap-2">
            <Avatar
              src={photoURL}
              name={name || "New user"}
              className="size-11 shrink-0"
            />
            <div className="relative flex-1">
              <ImageIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="photo"
                value={photoURL}
                onChange={(event) => setPhotoURL(event.target.value)}
                placeholder="https://… direct image link"
                className="input-base pr-11 pl-10"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                aria-label="Upload a profile photo"
                className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
              </button>
            </div>
          </div>
          <p className="mt-1 text-[0.62rem] text-muted-foreground">
            Paste a direct image link or{" "}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "upload to imgbb"}
            </button>
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
        </div>

        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <div className="relative">
            <KeyRound className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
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

          <div className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-3">
            {checks.map((check) => (
              <span
                key={check.label}
                className={cn(
                  "flex items-center gap-1.5 text-[0.62rem] transition-colors",
                  check.met ? "text-emerald-600" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-3.5 place-items-center rounded-full border",
                    check.met
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-border",
                  )}
                >
                  {check.met && <Check className="size-2.5" />}
                </span>
                {check.label}
              </span>
            ))}
          </div>
        </div>

        <ActionButton
          type="submit"
          size="lg"
          className="mt-2 w-full"
          disabled={loading}
        >
          {loading ? (
            <Spinner className="text-primary-foreground" />
          ) : (
            <>
              Create account
              <ArrowRight className="size-4" />
            </>
          )}
        </ActionButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

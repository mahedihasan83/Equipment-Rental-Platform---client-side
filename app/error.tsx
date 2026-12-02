"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { ActionButton, ActionLink } from "@/components/ui/action"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error("RigRent application error:", error)
  }, [error])

  return (
    <div className="grid min-h-svh place-items-center bg-background px-5">
      <div className="w-full max-w-lg text-center">
        <Link href="/" className="inline-block">
          <Logo />
        </Link>

        <span className="mx-auto mt-10 grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
          Something went sideways.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The page hit an unexpected error. Your data is safe — try again, or head
          back to the marketplace.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase">
            Reference {error.digest}
          </p>
        )}

        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <ActionButton onClick={reset}>
            <RotateCcw className="size-4" />
            Try again
          </ActionButton>
          <ActionLink href="/" variant="outline">
            Back to home
          </ActionLink>
        </div>
      </div>
    </div>
  )
}

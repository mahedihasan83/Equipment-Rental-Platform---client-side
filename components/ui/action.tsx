import Link from "next/link"
import * as React from "react"

import { cn } from "@/lib/utils"

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-55 active:translate-y-px [&_svg]:shrink-0"

const variants = {
  primary:
    "bg-primary text-primary-foreground shadow-[0_12px_28px_-16px_rgba(18,62,45,0.9)] hover:bg-primary/90",
  signal:
    "bg-signal text-signal-foreground shadow-[0_12px_28px_-16px_rgba(150,100,0,0.8)] hover:brightness-105",
  outline:
    "border border-border bg-card text-foreground hover:border-foreground/25 hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
  dark: "bg-foreground text-background hover:bg-foreground/90",
  danger:
    "border border-destructive/25 bg-destructive/10 text-destructive hover:bg-destructive/15",
} as const

const sizes = {
  sm: "h-9 px-4 text-[0.8rem] [&_svg]:size-4",
  md: "h-11 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 px-6 text-[0.95rem] [&_svg]:size-[1.05rem]",
  icon: "size-10 [&_svg]:size-[1.05rem]",
  "icon-sm": "size-9 [&_svg]:size-4",
} as const

export type ActionVariant = keyof typeof variants
export type ActionSize = keyof typeof sizes

export function actionClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ActionVariant
  size?: ActionSize
  className?: string
} = {}) {
  return cn(base, variants[variant], sizes[size], className)
}

type ActionLinkProps = React.ComponentProps<typeof Link> & {
  variant?: ActionVariant
  size?: ActionSize
}

export function ActionLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ActionLinkProps) {
  return (
    <Link className={actionClass({ variant, size, className })} {...props} />
  )
}

type ActionButtonProps = React.ComponentProps<"button"> & {
  variant?: ActionVariant
  size?: ActionSize
}

export function ActionButton({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={actionClass({ variant, size, className })}
      {...props}
    />
  )
}

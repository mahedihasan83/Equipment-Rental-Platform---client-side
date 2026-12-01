"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export function Pagination({
  page,
  pages,
  onChange,
  className,
}: {
  page: number
  pages: number
  onChange: (page: number) => void
  className?: string
}) {
  if (pages <= 1) return null

  const windowSize = 5
  let start = Math.max(1, page - Math.floor(windowSize / 2))
  const end = Math.min(pages, start + windowSize - 1)
  start = Math.max(1, end - windowSize + 1)
  const items = Array.from({ length: end - start + 1 }, (_, index) => start + index)

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1.5", className)}
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="grid size-9 place-items-center rounded-full border border-border bg-card transition hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="size-4" />
      </button>

      {start > 1 && (
        <>
          <PageDot number={1} page={page} onChange={onChange} />
          {start > 2 && <span className="px-1 text-xs text-muted-foreground">…</span>}
        </>
      )}

      {items.map((item) => (
        <PageDot key={item} number={item} page={page} onChange={onChange} />
      ))}

      {end < pages && (
        <>
          {end < pages - 1 && (
            <span className="px-1 text-xs text-muted-foreground">…</span>
          )}
          <PageDot number={pages} page={page} onChange={onChange} />
        </>
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
        className="grid size-9 place-items-center rounded-full border border-border bg-card transition hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}

function PageDot({
  number,
  page,
  onChange,
}: {
  number: number
  page: number
  onChange: (page: number) => void
}) {
  const active = number === page
  return (
    <button
      type="button"
      onClick={() => onChange(number)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "size-9 rounded-full text-[0.8rem] font-semibold transition",
        active
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-card hover:bg-muted",
      )}
    >
      {number}
    </button>
  )
}

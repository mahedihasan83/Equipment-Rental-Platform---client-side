"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowDownUp,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"

import { ActionButton } from "@/components/ui/action"
import { EmptyState } from "@/components/empty-state"
import { EquipmentCard } from "@/components/equipment-card"
import { Pagination } from "@/components/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import {
  CATEGORY_NAMES,
  RENTAL_TYPES,
  SORT_OPTIONS,
} from "@/lib/constants"
import { formatCurrency } from "@/lib/format"
import type { Equipment, Paginated } from "@/lib/types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 9

type Filters = {
  category: string
  rentalType: string
  minPrice: string
  maxPrice: string
  availability: string
}

const emptyFilters: Filters = {
  category: "",
  rentalType: "",
  minPrice: "",
  maxPrice: "",
  availability: "",
}

export function EquipmentBrowser() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const paramsKey = searchParams.toString()

  const [search, setSearch] = React.useState(searchParams.get("search") ?? "")
  const [result, setResult] = React.useState<Paginated<Equipment> | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const requestId = React.useRef(0)

  const urlSearch = searchParams.get("search") ?? ""
  const filters: Filters = {
    category: searchParams.get("category") ?? "",
    rentalType: searchParams.get("rentalType") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    availability: searchParams.get("availability") ?? "",
  }
  const sort = searchParams.get("sort") ?? "recent"
  const page = Number(searchParams.get("page") ?? 1) || 1
  const activeCount = Object.values(filters).filter(Boolean).length

  const updateParams = React.useCallback(
    (patch: Record<string, string>, resetPage = true) => {
      const next = new URLSearchParams(paramsKey)
      Object.entries(patch).forEach(([key, value]) => {
        if (!value) next.delete(key)
        else next.set(key, value)
      })
      if (resetPage) next.delete("page")
      const query = next.toString()
      router.replace(query ? `/equipment?${query}` : "/equipment", {
        scroll: false,
      })
    },
    [paramsKey, router],
  )

  React.useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  React.useEffect(() => {
    if (search === urlSearch) return
    const timer = setTimeout(() => updateParams({ search }), 450)
    return () => clearTimeout(timer)
  }, [search, urlSearch, updateParams])

  React.useEffect(() => {
    const id = ++requestId.current
    setLoading(true)
    setError("")

    api.equipment
      .list({
        search: urlSearch || undefined,
        category: filters.category || undefined,
        rentalType: filters.rentalType || undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
        availability:
          filters.availability === "available" ? "available" : undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      })
      .then((response) => {
        if (requestId.current === id) setResult(response)
      })
      .catch((reason: ApiError) => {
        if (requestId.current === id) setError(reason.message)
      })
      .finally(() => {
        if (requestId.current === id) setLoading(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey])

  function resetAll() {
    setSearch("")
    router.replace("/equipment", { scroll: false })
  }

  const filterProps = { filters, updateParams, activeCount }

  return (
    <div className="shell py-10 lg:py-14">
      <div className="flex flex-col gap-4 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow eyebrow-dot">All equipment</p>
          <h1 className="display-2 mt-3">
            Find your next{" "}
            <span className="text-muted-foreground">workhorse.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {result ? result.total : "—"} approved listings from verified owners.
            Search by name, location or category, then narrow it down.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase sm:flex">
            <ArrowDownUp className="size-3.5" />
            Server-side filters
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5">
            <FilterPanel {...filterProps} onReset={resetAll} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search equipment, brand or location…"
                className="h-12 w-full rounded-full border border-border bg-card pr-10 pl-11 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/15"
                aria-label="Search equipment"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ActionButton
                variant="outline"
                size="md"
                className="flex-1 lg:hidden"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="size-4" />
                Filters
                {activeCount > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.6rem] text-primary-foreground">
                    {activeCount}
                  </span>
                )}
              </ActionButton>

              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  aria-label="Sort equipment"
                  className="h-11 appearance-none rounded-full border border-border bg-card pr-9 pl-4 text-[0.78rem] font-medium outline-none transition focus:border-ring"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ArrowDownUp className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase">
              {loading ? "Loading" : `${result?.total ?? 0} results`}
            </span>
            {filters.category && (
              <FilterChip
                label={filters.category}
                onRemove={() => updateParams({ category: "" })}
              />
            )}
            {filters.rentalType && (
              <FilterChip
                label={
                  RENTAL_TYPES.find((type) => type.value === filters.rentalType)
                    ?.label ?? filters.rentalType
                }
                onRemove={() => updateParams({ rentalType: "" })}
              />
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <FilterChip
                label={`${filters.minPrice ? formatCurrency(Number(filters.minPrice)) : "Any"} – ${filters.maxPrice ? formatCurrency(Number(filters.maxPrice)) : "Any"}`}
                onRemove={() => updateParams({ minPrice: "", maxPrice: "" })}
              />
            )}
            {filters.availability && (
              <FilterChip
                label="Available only"
                onRemove={() => updateParams({ availability: "" })}
              />
            )}
            {urlSearch && (
              <FilterChip
                label={`“${urlSearch}”`}
                onRemove={() => updateParams({ search: "" })}
              />
            )}
            {activeCount + (urlSearch ? 1 : 0) > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="text-[0.7rem] font-semibold text-primary hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {loading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-border bg-card"
                >
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-9 w-full rounded-full" />
                  </div>
                </div>
              ))}

            {!loading &&
              result?.data.map((equipment) => (
                <EquipmentCard key={equipment._id} equipment={equipment} />
              ))}
          </div>

          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
              {error}
            </div>
          )}

          {!loading && !error && result?.data.length === 0 && (
            <EmptyState
              className="mt-8"
              title="No equipment matches those filters"
              description="Try removing a filter, widening the price range or searching for a different location."
              action={{ label: "Clear filters", onClick: resetAll }}
            />
          )}

          {!loading && result && result.pages > 1 && (
            <Pagination
              className="mt-10"
              page={result.page}
              pages={result.pages}
              onChange={(next) => updateParams({ page: String(next) }, false)}
            />
          )}
        </div>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm lg:hidden"
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background p-5 pb-8 lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Filter className="size-4" /> Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="grid size-9 place-items-center rounded-full border border-border"
                >
                  <X className="size-4" />
                </button>
              </div>
              <FilterPanel {...filterProps} onReset={resetAll} />
              <ActionButton className="mt-5 w-full" onClick={() => setFiltersOpen(false)}>
                Show {result?.total ?? 0} results
              </ActionButton>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[0.68rem] font-medium">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="text-muted-foreground hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </span>
  )
}

function FilterPanel({
  filters,
  updateParams,
  activeCount,
  onReset,
}: {
  filters: Filters
  updateParams: (patch: Record<string, string>, resetPage?: boolean) => void
  activeCount: number
  onReset: () => void
}) {
  const priceOptions = [50, 100, 200, 500]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold">
          <Filter className="size-3.5" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[0.55rem] text-primary-foreground">
              {activeCount}
            </span>
          )}
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-[0.65rem] font-semibold text-muted-foreground hover:text-foreground"
          >
            Reset
          </button>
        )}
      </div>

      <FilterGroup label="Category">
        <div className="space-y-1">
          <FilterRadio
            checked={!filters.category}
            onClick={() => updateParams({ category: "" })}
            label="All categories"
          />
          {CATEGORY_NAMES.map((category) => (
            <FilterRadio
              key={category}
              checked={filters.category === category}
              onClick={() => updateParams({ category })}
              label={category}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Rental type">
        <div className="flex flex-wrap gap-1.5">
          <FilterPill
            active={!filters.rentalType}
            onClick={() => updateParams({ rentalType: "" })}
          >
            Any
          </FilterPill>
          {RENTAL_TYPES.map((type) => (
            <FilterPill
              key={type.value}
              active={filters.rentalType === type.value}
              onClick={() => updateParams({ rentalType: type.value })}
            >
              {type.label}
            </FilterPill>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Price range">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[0.7rem] text-muted-foreground">
              $
            </span>
            <input
              type="number"
              min={0}
              value={filters.minPrice}
              onChange={(event) =>
                updateParams({ minPrice: event.target.value }, false)
              }
              placeholder="Min"
              aria-label="Minimum price"
              className="h-9 w-full rounded-lg border border-border bg-background pl-6 text-[0.75rem] outline-none focus:border-ring"
            />
          </div>
          <span className="text-muted-foreground">–</span>
          <div className="relative flex-1">
            <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[0.7rem] text-muted-foreground">
              $
            </span>
            <input
              type="number"
              min={0}
              value={filters.maxPrice}
              onChange={(event) =>
                updateParams({ maxPrice: event.target.value }, false)
              }
              placeholder="Max"
              aria-label="Maximum price"
              className="h-9 w-full rounded-lg border border-border bg-background pl-6 text-[0.75rem] outline-none focus:border-ring"
            />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {priceOptions.map((price) => (
            <button
              key={price}
              type="button"
              onClick={() => updateParams({ maxPrice: String(price) })}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[0.65rem] transition",
                filters.maxPrice === String(price)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-muted",
              )}
            >
              Under {formatCurrency(price)}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-[0.75rem] text-muted-foreground">
            Available only
          </span>
          <span
            role="switch"
            aria-checked={filters.availability === "available"}
            onClick={() =>
              updateParams({
                availability:
                  filters.availability === "available" ? "" : "available",
              })
            }
            className={cn(
              "relative h-6 w-11 rounded-full transition",
              filters.availability === "available"
                ? "bg-primary"
                : "bg-muted ring-1 ring-border",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all",
                filters.availability === "available" ? "left-[1.4rem]" : "left-0.5",
              )}
            />
          </span>
        </label>
      </FilterGroup>
    </div>
  )
}

function FilterGroup({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="border-t border-border pt-4 first:border-t-0 first:pt-0">
      <p className="mb-2.5 font-mono text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase">
        {label}
      </p>
      {children}
    </div>
  )
}

function FilterRadio({
  checked,
  onClick,
  label,
}: {
  checked: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left text-[0.75rem] transition",
        checked
          ? "bg-accent font-semibold text-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-3.5 shrink-0 place-items-center rounded-full border",
          checked ? "border-primary" : "border-border",
        )}
      >
        {checked && <span className="size-1.5 rounded-full bg-primary" />}
      </span>
      {label}
    </button>
  )
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[0.68rem] font-medium transition",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

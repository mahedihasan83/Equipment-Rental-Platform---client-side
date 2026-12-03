"use client"

import * as React from "react"
import Image from "next/image"
import { ImageIcon, Loader2, Save, Upload } from "lucide-react"
import { toast } from "sonner"

import { ActionButton } from "@/components/ui/action"
import {
  CATEGORY_NAMES,
  CONDITION_OPTIONS,
  RENTAL_TYPES,
} from "@/lib/constants"
import { formatCurrency, rentalUnit } from "@/lib/format"
import { uploadToImgbb } from "@/lib/imgbb"
import type { CreateEquipmentInput, Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

const fallbackImage =
  "https://images.unsplash.com/photo-1517089596392-fb9a9033e05b?auto=format&fit=crop&w=1200&q=80"

export function EquipmentForm({
  initial,
  submitLabel = "Submit listing",
  onSubmit,
  onCancel,
}: {
  initial?: Equipment
  submitLabel?: string
  onSubmit: (input: CreateEquipmentInput) => Promise<void>
  onCancel?: () => void
}) {
  const [form, setForm] = React.useState<CreateEquipmentInput>({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? CATEGORY_NAMES[0],
    location: initial?.location ?? "",
    price: initial?.price ?? 0,
    rentalType: initial?.rentalType ?? "daily",
    quantity: initial?.quantity ?? 1,
    condition: initial?.condition ?? "excellent",
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    image: initial?.image ?? "",
    terms:
      initial?.terms ??
      "Valid photo ID required at handover. Equipment must be returned clean and fuelled. Free cancellation up to 48 hours before pickup.",
  })
  const [submitting, setSubmitting] = React.useState(false)
  const [imageOk, setImageOk] = React.useState(Boolean(initial?.image))
  const [uploading, setUploading] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)

  function update<K extends keyof CreateEquipmentInput>(
    key: K,
    value: CreateEquipmentInput[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToImgbb(file)
      setImageOk(true)
      update("image", url)
      toast.success("Image uploaded", {
        description: "The imgbb link was added to the listing.",
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    if (!form.name.trim() || form.name.trim().length < 3) {
      toast.error("Give your equipment a descriptive name")
      return
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      toast.error("Add at least a short description (20+ characters)")
      return
    }
    if (!form.location.trim()) {
      toast.error("Where is the equipment located?")
      return
    }
    if (!Number.isFinite(form.price) || form.price <= 0) {
      toast.error("Set a rental price greater than zero")
      return
    }
    if (!Number.isFinite(form.quantity) || form.quantity < 1) {
      toast.error("Quantity must be at least 1")
      return
    }
    if (!form.brand.trim() || !form.model.trim()) {
      toast.error("Add the brand and model")
      return
    }
    if (!/^https?:\/\//i.test(form.image.trim())) {
      toast.error("Image must be a full https:// URL")
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        image: form.image.trim(),
        terms: form.terms.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Listing name" className="sm:col-span-2">
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. CAT 320 Excavator with operator"
            className="input-base"
            required
          />
        </Field>

        <Field label="Category">
          <select
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
            className="input-base"
          >
            {CATEGORY_NAMES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Location">
          <input
            value={form.location}
            onChange={(event) => update("location", event.target.value)}
            placeholder="Oakland, CA"
            className="input-base"
            required
          />
        </Field>

        <Field label="Brand">
          <input
            value={form.brand}
            onChange={(event) => update("brand", event.target.value)}
            placeholder="Caterpillar"
            className="input-base"
            required
          />
        </Field>

        <Field label="Model">
          <input
            value={form.model}
            onChange={(event) => update("model", event.target.value)}
            placeholder="320 GC"
            className="input-base"
            required
          />
        </Field>

        <Field label="Rental price (USD)">
          <input
            type="number"
            min={1}
            step="0.01"
            value={form.price || ""}
            onChange={(event) => update("price", Number(event.target.value))}
            placeholder="450"
            className="input-base"
            required
          />
          <p className="mt-1 text-[0.62rem] text-muted-foreground">
            {form.price > 0
              ? `${formatCurrency(form.price)} per ${rentalUnit(form.rentalType)}`
              : "Charged per rental period"}
          </p>
        </Field>

        <Field label="Units available">
          <input
            type="number"
            min={1}
            value={form.quantity || ""}
            onChange={(event) => update("quantity", Number(event.target.value))}
            className="input-base"
            required
          />
        </Field>

        <Field label="Condition">
          <select
            value={form.condition}
            onChange={(event) =>
              update("condition", event.target.value as CreateEquipmentInput["condition"])
            }
            className="input-base"
          >
            {CONDITION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Rental type">
          <div className="flex h-11 items-center gap-1 rounded-xl border border-border bg-muted/50 p-1">
            {RENTAL_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => update("rentalType", option.value)}
                className={cn(
                  "h-full flex-1 rounded-lg text-[0.72rem] font-medium transition",
                  form.rentalType === option.value
                    ? "bg-card shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Field>
      </div>

      <Field label="Image URL">
        <div className="flex items-start gap-3">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
            {form.image && imageOk ? (
              <Image
                src={form.image}
                alt="Equipment preview"
                fill
                unoptimized
                sizes="64px"
                className="object-cover"
                onError={() => setImageOk(false)}
                onLoad={() => setImageOk(true)}
              />
            ) : (
              <span className="grid size-full place-items-center text-muted-foreground">
                <ImageIcon className="size-5" />
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <input
              value={form.image}
              onChange={(event) => {
                setImageOk(true)
                update("image", event.target.value)
              }}
              placeholder="https://images.unsplash.com/photo-…"
              className="input-base"
              required
            />
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.62rem] text-muted-foreground">
              <span>Paste a hosted image URL (Unsplash, imgbb or your CDN).</span>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Upload className="size-3" />
                )}
                {uploading ? "Uploading…" : "Upload from device"}
              </button>
              {!form.image && (
                <button
                  type="button"
                  onClick={() => update("image", fallbackImage)}
                  className="font-semibold text-primary hover:underline"
                >
                  Use a sample image
                </button>
              )}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
          </div>
        </div>
      </Field>

      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          rows={4}
          placeholder="What’s included, what condition it’s in, operator/delivery options…"
          className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/15"
          required
        />
      </Field>

      <Field label="Rental terms">
        <textarea
          value={form.terms}
          onChange={(event) => update("terms", event.target.value)}
          rows={3}
          className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/15"
        />
      </Field>

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        {onCancel && (
          <ActionButton variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </ActionButton>
        )}
        <ActionButton type="submit" disabled={submitting}>
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {submitting ? "Saving…" : submitLabel}
        </ActionButton>
      </div>
    </form>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      {children}
    </div>
  )
}

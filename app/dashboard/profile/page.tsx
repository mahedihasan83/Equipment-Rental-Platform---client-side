"use client"

import * as React from "react"
import {
  Camera,
  Check,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/page-header"
import { Avatar } from "@/components/ui/avatar"
import { ActionButton } from "@/components/ui/action"
import { Spinner } from "@/components/ui/spinner"
import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { formatDate } from "@/lib/format"
import { roleLabel } from "@/lib/nav"
import { validateEmail } from "@/lib/validation"

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const [name, setName] = React.useState(user?.name ?? "")
  const [photoURL, setPhotoURL] = React.useState(user?.photoURL ?? "")
  const [phone, setPhone] = React.useState(user?.phone ?? "")
  const [address, setAddress] = React.useState(user?.address ?? "")
  const [saving, setSaving] = React.useState(false)

  if (!user) return null

  const dirty =
    name !== user.name ||
    photoURL !== (user.photoURL ?? "") ||
    phone !== (user.phone ?? "") ||
    address !== (user.address ?? "")

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!user) return
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Enter your full name")
      return
    }
    if (!validateEmail(user.email)) {
      toast.error("Your account email looks invalid — contact support")
      return
    }
    setSaving(true)
    try {
      const { user: updated } = await api.users.updateProfile({
        name: name.trim(),
        photoURL: photoURL.trim(),
        phone: phone.trim(),
        address: address.trim(),
      })
      setUser(updated)
      toast.success("Profile saved")
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not save profile"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My profile"
        title="Your account, your details."
        description="Keep your contact information current so owners and renters can reach you about handovers."
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
        <section className="rounded-2xl border border-border bg-card">
          <div className="relative overflow-hidden border-b border-border bg-[#0e231b] px-5 py-7 text-[#f4f1e8]">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                backgroundSize: "44px 44px",
              }}
            />
            <div className="relative flex items-center gap-4">
              <span className="relative">
                <Avatar
                  src={photoURL || user.photoURL}
                  name={name || user.name}
                  className="size-16 border-2 border-white/20 bg-white/10 text-lg text-white"
                />
                <span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-signal text-signal-foreground">
                  <Camera className="size-3" />
                </span>
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-semibold">
                  {name || user.name}
                </p>
                <p className="truncate text-[0.72rem] text-white/60">
                  {user.email}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[0.52rem] tracking-[0.14em] uppercase">
                  {roleLabel[user.role]}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="field-label">
                  Full name
                </label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="profile-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="input-base pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-email" className="field-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="profile-email"
                    value={user.email}
                    readOnly
                    className="input-base cursor-not-allowed bg-muted/50 pl-10"
                  />
                </div>
                <p className="mt-1 text-[0.62rem] text-muted-foreground">
                  Email cannot be changed. Contact support if you need help.
                </p>
              </div>

              <div>
                <label htmlFor="profile-photo" className="field-label">
                  Photo URL
                </label>
                <input
                  id="profile-photo"
                  value={photoURL}
                  onChange={(event) => setPhotoURL(event.target.value)}
                  placeholder="https://…"
                  className="input-base"
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="field-label">
                  Phone number
                </label>
                <div className="relative">
                  <Phone className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="profile-phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+1 (415) 555-0123"
                    className="input-base pl-10"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-address" className="field-label">
                  Default delivery / pickup address
                </label>
                <div className="relative">
                  <MapPin className="absolute top-3.5 left-3.5 size-4 text-muted-foreground" />
                  <textarea
                    id="profile-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    rows={2}
                    placeholder="Street, city, postcode"
                    className="w-full rounded-xl border border-input bg-card py-2.5 pr-3.5 pl-10 text-sm transition outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-[0.66rem] text-muted-foreground">
                Saved securely against your JWT session.
              </p>
              <ActionButton type="submit" disabled={saving || !dirty}>
                {saving ? (
                  <Spinner className="size-4" />
                ) : (
                  <Save className="size-4" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </ActionButton>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="flex items-center gap-2 font-display text-[0.95rem] font-semibold">
              <ShieldCheck className="size-4 text-primary" />
              Account security
            </p>
            <dl className="mt-4 space-y-3 text-[0.72rem]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Role</dt>
                <dd className="font-semibold">{roleLabel[user.role]}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Joined</dt>
                <dd className="font-semibold">
                  {formatDate(user.joinedAt ?? user.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Session</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  <Check className="size-3.5" />
                  JWT active
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-[0.66rem] leading-relaxed text-muted-foreground">
              Your access token is attached to every API request and verified by
              the Express server. Signing out clears it immediately.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="font-mono text-[0.55rem] tracking-[0.16em] text-muted-foreground uppercase">
              Good to know
            </p>
            <ul className="mt-3 space-y-2 text-[0.7rem] leading-relaxed text-muted-foreground">
              <li>
                Owners see your phone number only after a booking is confirmed.
              </li>
              <li>A complete address makes checkout one tap faster.</li>
              <li>Profile photos are pulled from the URL you provide.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}

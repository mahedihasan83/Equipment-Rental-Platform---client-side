"use client"

import { useRouter } from "next/navigation"
import { CheckCircle2, Info } from "lucide-react"
import { toast } from "sonner"

import { AccessDenied } from "@/components/dashboard/access-denied"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { DashboardCard, PageHeader } from "@/components/dashboard/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { useRequireAuth } from "@/lib/auth-provider"

export default function AddEquipmentPage() {
  const router = useRouter()
  const { authorized, status } = useRequireAuth(["owner"])

  if (status === "loading") return <Skeleton className="h-96 rounded-2xl" />
  if (!authorized) return <AccessDenied role="owner" />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner workspace"
        title="List a new piece of equipment."
        description="Add clear photos, honest condition notes and a fair rate. Every new listing is reviewed by an admin before it goes live."
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <DashboardCard
          title="Listing details"
          description="Fields marked by the form validation are required."
        >
          <EquipmentForm
            submitLabel="Submit for approval"
            onSubmit={async (input) => {
              try {
                await api.equipment.create(input)
                toast.success("Listing submitted", {
                  description:
                    "An admin will review it shortly. You can track the status under My Equipment.",
                })
                router.push("/dashboard/my-equipment")
              } catch (error) {
                toast.error(
                  error instanceof ApiError
                    ? error.message
                    : "Could not create the listing",
                )
              }
            }}
          />
        </DashboardCard>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="flex items-center gap-2 text-[0.8rem] font-semibold">
              <Info className="size-4 text-primary" />
              A listing that books
            </p>
            <ul className="mt-3 space-y-2.5 text-[0.7rem] leading-relaxed text-muted-foreground">
              {[
                "Use a bright, wide photo of the actual machine — not a stock catalogue shot.",
                "Mention attachments, fuel policy, delivery radius and operator options.",
                "Price weekly and monthly rates competitively; longer rentals drive most revenue.",
                "Keep availability accurate so confirmed bookings never collide.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="font-mono text-[0.55rem] tracking-[0.16em] text-muted-foreground uppercase">
              Approval flow
            </p>
            <ol className="mt-3 space-y-2.5 text-[0.7rem] text-muted-foreground">
              {[
                "You submit the listing — status becomes pending.",
                "An admin checks photos, terms and ownership.",
                "Approved listings appear in search instantly.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[0.52rem] font-semibold text-primary">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  )
}

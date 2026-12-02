import { ShieldAlert } from "lucide-react"

import { PageLoader } from "@/components/ui/spinner"
import { ActionLink } from "@/components/ui/action"

export function AccessDenied({ role }: { role: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold">
        This area is for {role}s
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your account does not have permission to view this page. If you think that
        is a mistake, contact the RigRent team.
      </p>
      <ActionLink href="/dashboard" className="mt-6">
        Back to my dashboard
      </ActionLink>
    </div>
  )
}

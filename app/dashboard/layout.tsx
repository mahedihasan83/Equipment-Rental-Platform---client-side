import { DashboardShell } from "@/components/dashboard/shell"

export const metadata = {
  title: "Dashboard",
  description: "Manage your RigRent rentals, listings and account.",
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell>{children}</DashboardShell>
}

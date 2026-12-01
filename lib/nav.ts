import type { Role } from "./types"

export interface DashboardLink {
  label: string
  href: string
  icon:
    | "dashboard"
    | "bookings"
    | "heart"
    | "user"
    | "plus"
    | "package"
    | "rentals"
    | "users"
    | "shield"
    | "wallet"
}

export const dashboardNav: Record<Role, DashboardLink[]> = {
  customer: [
    { label: "My Rentals", href: "/dashboard/rentals", icon: "bookings" },
    { label: "Favorites", href: "/dashboard/favorites", icon: "heart" },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
  owner: [
    { label: "Add Equipment", href: "/dashboard/add-equipment", icon: "plus" },
    { label: "My Equipment", href: "/dashboard/my-equipment", icon: "package" },
    {
      label: "Equipment Rentals",
      href: "/dashboard/owner-rentals",
      icon: "rentals",
    },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
  admin: [
    { label: "All Users", href: "/dashboard/users", icon: "users" },
    { label: "All Equipment", href: "/dashboard/equipment", icon: "shield" },
    { label: "All Rentals", href: "/dashboard/all-rentals", icon: "wallet" },
    { label: "My Profile", href: "/dashboard/profile", icon: "user" },
  ],
}

export const roleLabel: Record<Role, string> = {
  customer: "Customer",
  owner: "Equipment owner",
  admin: "Administrator",
}

export function dashboardHome(role: Role) {
  return role === "admin"
    ? "/dashboard"
    : role === "owner"
      ? "/dashboard"
      : "/dashboard"
}

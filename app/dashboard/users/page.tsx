"use client"

import * as React from "react"
import { Search, ShieldCheck, Trash2, UserCog, Users } from "lucide-react"
import { toast } from "sonner"

import { AccessDenied } from "@/components/dashboard/access-denied"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  DashboardCard,
  PageHeader,
  StatCard,
} from "@/components/dashboard/page-header"
import { EmptyState } from "@/components/empty-state"
import { Avatar } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api, ApiError } from "@/lib/api"
import { useAuth, useRequireAuth } from "@/lib/auth-provider"
import { formatDate } from "@/lib/format"
import type { Role, User } from "@/lib/types"
import { cn } from "@/lib/utils"

const roles: Role[] = ["customer", "owner", "admin"]

export default function AdminUsersPage() {
  const { authorized, status } = useRequireAuth(["admin"])
  const { user: me } = useAuth()
  const [users, setUsers] = React.useState<User[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState<Role | "all">("all")
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState<User | null>(null)
  const [deleteBusy, setDeleteBusy] = React.useState(false)

  React.useEffect(() => {
    if (!authorized) return
    let cancelled = false
    api.users
      .list()
      .then((response) => {
        if (!cancelled) setUsers(response.data)
      })
      .catch((error: ApiError) => {
        if (!cancelled) toast.error(error.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authorized])

  if (status === "loading") return <Skeleton className="h-96 rounded-2xl" />
  if (!authorized) return <AccessDenied role="admin" />

  async function changeRole(target: User, role: Role) {
    setBusyId(target._id)
    try {
      const { user } = await api.users.updateRole(target._id, role)
      setUsers((current) =>
        current.map((item) =>
          item._id === user._id ? { ...item, ...user } : item
        )
      )
      toast.success(
        `${target.name} is now ${role === "owner" ? "an owner" : `a ${role}`}`
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not change role"
      )
    } finally {
      setBusyId(null)
    }
  }

  async function deleteUser() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.users.remove(deleting._id)
      setUsers((current) => current.filter((item) => item._id !== deleting._id))
      toast.success("User removed")
      setDeleting(null)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not remove user"
      )
    } finally {
      setDeleteBusy(false)
    }
  }

  const query = search.trim().toLowerCase()
  const filtered = users.filter((user) => {
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesQuery =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    return matchesRole && matchesQuery
  })

  const customers = users.filter((user) => user.role === "customer").length
  const owners = users.filter((user) => user.role === "owner").length
  const admins = users.filter((user) => user.role === "admin").length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="People on the platform."
        description="Promote trusted owners, demote accounts or remove users. Changes take effect immediately."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={users.length} icon={Users} />
        <StatCard label="Customers" value={customers} icon={Users} tone="sky" />
        <StatCard label="Owners" value={owners} icon={UserCog} tone="emerald" />
        <StatCard
          label="Admins"
          value={admins}
          icon={ShieldCheck}
          tone="signal"
        />
      </div>

      <DashboardCard
        title="User directory"
        description="Role changes are written to the database and applied to the next API request."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email…"
                aria-label="Search users"
                className="h-8 w-44 rounded-full border border-border bg-background pr-3 pl-8 text-[0.72rem] outline-none focus:border-ring"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as Role | "all")
              }
              aria-label="Filter by role"
              className="h-8 rounded-full border border-border bg-background px-2.5 text-[0.7rem] outline-none focus:border-ring"
            >
              <option value="all">All roles</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>
        }
        className="min-w-0"
      >
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[15rem]">User</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Remove</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((user) => {
                  const isMe = user._id === me?._id
                  return (
                    <TableRow key={user._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={user.photoURL}
                            name={user.name}
                            className="size-9"
                          />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-[0.8rem] font-semibold">
                              <span className="max-w-48 truncate">
                                {user.name}
                              </span>
                              {isMe && (
                                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[0.52rem] font-semibold text-primary">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="max-w-56 truncate text-[0.66rem] text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-[0.72rem] text-muted-foreground">
                        {formatDate(user.createdAt ?? user.joinedAt)}
                      </TableCell>
                      <TableCell>
                        <select
                          value={user.role}
                          disabled={busyId === user._id}
                          onChange={(event) =>
                            changeRole(user, event.target.value as Role)
                          }
                          aria-label={`Role for ${user.name}`}
                          className={cn(
                            "h-8 rounded-full border border-border bg-background px-2.5 text-[0.7rem] font-medium capitalize outline-none focus:border-ring",
                            busyId === user._id && "opacity-60"
                          )}
                        >
                          {roles.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => setDeleting(user)}
                          disabled={isMe}
                          aria-label={`Remove ${user.name}`}
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-30"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No users match that search"
            description="Try a different name, email or role filter."
            action={{
              label: "Clear filters",
              onClick: () => {
                setSearch("")
                setRoleFilter("all")
              },
            }}
          />
        )}
      </DashboardCard>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Remove this user?"
        description={
          deleting
            ? `${deleting.name} (${deleting.email}) will lose access immediately. This cannot be undone.`
            : ""
        }
        confirmLabel="Remove user"
        onConfirm={deleteUser}
        busy={deleteBusy}
      />
    </div>
  )
}

"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { api } from "@/lib/api"
import { cacheUser, clearSession, saveToken } from "@/lib/session"
import { PageLoader } from "@/components/ui/spinner"

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [message, setMessage] = React.useState("Completing sign in")

  React.useEffect(() => {
    const token =
      searchParams.get("token") || searchParams.get("access_token") || ""
    const error = searchParams.get("error")

    async function complete() {
      if (error) {
        setMessage("Google sign-in failed")
        toast.error(error)
        router.replace("/login")
        return
      }

      if (!token) {
        setMessage("Missing sign-in token")
        toast.error("Google sign-in did not return a token")
        router.replace("/login")
        return
      }

      saveToken(token)
      try {
        setMessage("Verifying your account")
        const { user } = await api.auth.me()
        saveToken(token)
        cacheUser(user)
        toast.success(`Welcome, ${user.name.split(" ")[0]}`)
        router.replace("/dashboard")
        router.refresh()
      } catch (error) {
        clearSession()
        toast.error(
          error instanceof Error ? error.message : "Could not complete sign in",
        )
        router.replace("/login")
      }
    }

    complete()
  }, [router, searchParams])

  return <PageLoader label={message} />
}

export default function AuthCallbackPage() {
  return (
    <React.Suspense fallback={<PageLoader />}>
      <CallbackContent />
    </React.Suspense>
  )
}

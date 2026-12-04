import { Suspense } from "react"

import { LoginForm } from "@/components/auth/login-form"
import { PageLoader } from "@/components/ui/spinner"

export const metadata = {
  title: "Sign in",
  description:
    "Sign in to your RigRent account to manage rentals and listings.",
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Preparing sign in" />}>
      <LoginForm />
    </Suspense>
  )
}

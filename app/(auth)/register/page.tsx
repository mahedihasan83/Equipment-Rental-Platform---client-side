import { Suspense } from "react"

import { RegisterForm } from "@/components/auth/register-form"
import { PageLoader } from "@/components/ui/spinner"

export const metadata = {
  title: "Create account",
  description:
    "Create a free RigRent account to rent equipment or list your own for hire.",
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader label="Preparing registration" />}>
      <RegisterForm />
    </Suspense>
  )
}

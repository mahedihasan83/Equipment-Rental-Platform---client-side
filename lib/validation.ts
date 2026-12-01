export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
}

export interface PasswordCheck {
  label: string
  met: boolean
}

export function passwordChecks(password: string): PasswordCheck[] {
  return [
    { label: "At least 6 characters", met: password.length >= 6 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
  ]
}

export function validatePassword(password: string): string | null {
  const checks = passwordChecks(password)
  const firstFailure = checks.find((check) => !check.met)
  return firstFailure ? firstFailure.label : null
}

export function isStrongPassword(password: string) {
  return passwordChecks(password).every((check) => check.met)
}

export function required(value: unknown) {
  return typeof value === "string" ? value.trim().length > 0 : Boolean(value)
}

export function isSafeImageUrl(value: string) {
  return /^https?:\/\/.+/i.test(value.trim())
}

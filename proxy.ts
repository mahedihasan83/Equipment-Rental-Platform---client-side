import { NextResponse, type NextRequest } from "next/server"

import { TOKEN_COOKIE } from "@/lib/constants"

const PROTECTED_PREFIXES = ["/dashboard", "/checkout", "/payment"]
const AUTH_PAGES = ["/login", "/register"]


export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const token = request.cookies.get(TOKEN_COOKIE)?.value

  const isProtected =
    PROTECTED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    ) || /^\/equipment\/[^/]+$/.test(pathname)

  if (isProtected && !token) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.search = ""
    url.searchParams.set("redirect", `${pathname}${search}`)
    return NextResponse.redirect(url)
  }

  if (token && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    url.search = ""
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout/:path*",
    "/payment/:path*",
    "/equipment/:path*",
    "/login",
    "/register",
  ],
}

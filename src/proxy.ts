import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const session = request.cookies.get("amor_session")
  const { pathname } = request.nextUrl

  if (!session && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (session && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
}

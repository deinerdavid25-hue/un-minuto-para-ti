import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"
import { config, proxy } from "@/proxy"

function makeRequest(path: string, withSession: boolean) {
  const req = new NextRequest(new URL(`https://example.com${path}`))
  if (withSession) {
    req.cookies.set("amor_session", JSON.stringify({ user: "rosadesierra" }))
  }
  return req
}

describe("proxy middleware", () => {
  it("redirects unauthenticated users away from /dashboard to /login", () => {
    const res = proxy(makeRequest("/dashboard/diary", false))
    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toBe("https://example.com/login")
  })

  it("allows authenticated users to reach /dashboard", () => {
    const res = proxy(makeRequest("/dashboard/diary", true))
    expect(res.headers.get("location")).toBeNull()
  })

  it("redirects authenticated users away from /login to /dashboard", () => {
    const res = proxy(makeRequest("/login", true))
    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toBe("https://example.com/dashboard")
  })

  it("allows unauthenticated users to reach /login", () => {
    const res = proxy(makeRequest("/login", false))
    expect(res.headers.get("location")).toBeNull()
  })

  it("exposes a matcher config for dashboard and login routes", () => {
    expect(config.matcher).toEqual(["/dashboard/:path*", "/login"])
  })
})

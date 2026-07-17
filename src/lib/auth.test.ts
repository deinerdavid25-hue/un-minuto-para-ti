import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { clearSession, getSession, setSession } from "@/lib/auth"

const SESSION_KEY = "amor_session"

describe("auth session helpers", () => {
  beforeEach(() => {
    localStorage.clear()
    // Reset cookies between tests.
    document.cookie
      .split(";")
      .forEach((c) => {
        const name = c.split("=")[0]?.trim()
        if (name) {
          document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
        }
      })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe("getSession", () => {
    it("returns null when nothing is stored", () => {
      expect(getSession()).toBeNull()
    })

    it("returns the parsed session when present", () => {
      const session = { user: "rosadesierra", timestamp: 123 }
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      expect(getSession()).toEqual(session)
    })

    it("returns null when the stored value is not valid JSON", () => {
      localStorage.setItem(SESSION_KEY, "not-json{")
      expect(getSession()).toBeNull()
    })
  })

  describe("setSession", () => {
    it("stores the session in localStorage with a timestamp", () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(1_700_000_000_000))

      setSession("deinerdeurbay")

      expect(JSON.parse(localStorage.getItem(SESSION_KEY) as string)).toEqual({
        user: "deinerdeurbay",
        timestamp: 1_700_000_000_000,
      })
    })

    it("also writes a cookie mirroring the session", () => {
      setSession("rosadesierra")
      expect(document.cookie).toContain(`${SESSION_KEY}=`)
      expect(document.cookie).toContain("rosadesierra")
    })
  })

  describe("clearSession", () => {
    it("removes the session from localStorage", () => {
      setSession("rosadesierra")
      expect(getSession()).not.toBeNull()

      clearSession()

      expect(localStorage.getItem(SESSION_KEY)).toBeNull()
      expect(getSession()).toBeNull()
    })
  })
})

import { beforeEach, describe, expect, it } from "vitest"
import {
  clearSession,
  getSession,
  hasActiveSession,
  setSession,
} from "@/lib/session"

const SESSION_KEY = "amor_session"

function clearCookies() {
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0]?.trim()
    if (name) {
      document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    }
  })
}

describe("session helpers", () => {
  beforeEach(() => {
    localStorage.clear()
    clearCookies()
  })

  describe("getSession", () => {
    it("returns null when empty", () => {
      expect(getSession()).toBeNull()
    })

    it("parses a stored session", () => {
      const session = { user: "rosadesierra", timestamp: 42 }
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      expect(getSession()).toEqual(session)
    })

    it("returns null on malformed JSON", () => {
      localStorage.setItem(SESSION_KEY, "{oops")
      expect(getSession()).toBeNull()
    })
  })

  describe("hasActiveSession", () => {
    it("is false with no session anywhere", () => {
      expect(hasActiveSession()).toBe(false)
    })

    it("is true when a session exists in localStorage", () => {
      setSession("deinerdeurbay")
      // Remove the cookie to prove localStorage alone is enough.
      clearCookies()
      expect(hasActiveSession()).toBe(true)
    })

    it("is true when only the cookie is present", () => {
      document.cookie = `${SESSION_KEY}=${encodeURIComponent(
        JSON.stringify({ user: "rosadesierra", timestamp: 1 }),
      )}; path=/`
      expect(getSession()).toBeNull()
      expect(hasActiveSession()).toBe(true)
    })
  })

  describe("setSession / clearSession", () => {
    it("writes localStorage and cookie, then clears both", () => {
      setSession("rosadesierra")
      expect(getSession()).not.toBeNull()
      expect(document.cookie).toContain(SESSION_KEY)

      clearSession()

      expect(localStorage.getItem(SESSION_KEY)).toBeNull()
      expect(hasActiveSession()).toBe(false)
    })
  })
})

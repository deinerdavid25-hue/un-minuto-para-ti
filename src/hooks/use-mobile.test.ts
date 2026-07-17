import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useIsMobile } from "@/hooks/use-mobile"

type Listener = () => void

function setupMatchMedia(initialWidth: number) {
  const listeners = new Set<Listener>()

  window.matchMedia = vi.fn().mockImplementation((queryString: string) => ({
    matches: false,
    media: queryString,
    addEventListener: (_: string, cb: Listener) => listeners.add(cb),
    removeEventListener: (_: string, cb: Listener) => listeners.delete(cb),
    dispatchEvent: () => true,
  })) as unknown as typeof window.matchMedia

  const setWidth = (width: number) => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: width,
    })
    listeners.forEach((cb) => cb())
  }

  setWidth(initialWidth)
  return { setWidth }
}

describe("useIsMobile", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 1024,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("returns false for a desktop width", () => {
    setupMatchMedia(1024)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)
  })

  it("returns true for a mobile width", () => {
    setupMatchMedia(500)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(true)
  })

  it("updates when the viewport crosses the breakpoint", () => {
    const { setWidth } = setupMatchMedia(1024)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)

    act(() => setWidth(400))
    expect(result.current).toBe(true)

    act(() => setWidth(900))
    expect(result.current).toBe(false)
  })
})

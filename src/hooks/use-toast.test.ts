import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { reducer, toast, useToast } from "@/hooks/use-toast"

type State = { toasts: Array<{ id: string; open?: boolean; title?: string }> }

describe("use-toast reducer", () => {
  const base: State = { toasts: [] }

  it("ADD_TOAST prepends and respects the toast limit of 1", () => {
    const withOne = reducer(base as never, {
      type: "ADD_TOAST",
      toast: { id: "1", open: true },
    } as never) as State

    expect(withOne.toasts).toHaveLength(1)
    expect(withOne.toasts[0].id).toBe("1")

    const withTwo = reducer(withOne as never, {
      type: "ADD_TOAST",
      toast: { id: "2", open: true },
    } as never) as State

    expect(withTwo.toasts).toHaveLength(1)
    expect(withTwo.toasts[0].id).toBe("2")
  })

  it("UPDATE_TOAST merges fields for the matching id only", () => {
    const start: State = {
      toasts: [
        { id: "1", title: "a" },
        { id: "2", title: "b" },
      ],
    }
    const next = reducer(start as never, {
      type: "UPDATE_TOAST",
      toast: { id: "1", title: "updated" },
    } as never) as State

    expect(next.toasts.find((t) => t.id === "1")?.title).toBe("updated")
    expect(next.toasts.find((t) => t.id === "2")?.title).toBe("b")
  })

  it("DISMISS_TOAST sets open=false for a specific id", () => {
    const start: State = { toasts: [{ id: "1", open: true }] }
    const next = reducer(start as never, {
      type: "DISMISS_TOAST",
      toastId: "1",
    } as never) as State

    expect(next.toasts[0].open).toBe(false)
  })

  it("DISMISS_TOAST without an id closes all toasts", () => {
    const start: State = {
      toasts: [
        { id: "1", open: true },
        { id: "2", open: true },
      ],
    }
    const next = reducer(start as never, {
      type: "DISMISS_TOAST",
    } as never) as State

    expect(next.toasts.every((t) => t.open === false)).toBe(true)
  })

  it("REMOVE_TOAST removes a specific id", () => {
    const start: State = {
      toasts: [
        { id: "1" },
        { id: "2" },
      ],
    }
    const next = reducer(start as never, {
      type: "REMOVE_TOAST",
      toastId: "1",
    } as never) as State

    expect(next.toasts).toEqual([{ id: "2" }])
  })

  it("REMOVE_TOAST without an id clears everything", () => {
    const start: State = { toasts: [{ id: "1" }, { id: "2" }] }
    const next = reducer(start as never, {
      type: "REMOVE_TOAST",
    } as never) as State

    expect(next.toasts).toEqual([])
  })
})

describe("toast() and useToast()", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("adds a toast and exposes control handles", () => {
    const { result } = renderHook(() => useToast())

    let handle: ReturnType<typeof toast>
    act(() => {
      handle = toast({ title: "Hello" })
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].title).toBe("Hello")
    expect(result.current.toasts[0].open).toBe(true)
    expect(typeof handle!.id).toBe("string")
  })

  it("update() changes an existing toast", () => {
    const { result } = renderHook(() => useToast())

    let handle: ReturnType<typeof toast>
    act(() => {
      handle = toast({ title: "Before" })
    })
    act(() => {
      handle!.update({ id: handle!.id, title: "After" } as never)
    })

    expect(result.current.toasts[0].title).toBe("After")
  })

  it("dismiss() marks the toast as closed", () => {
    const { result } = renderHook(() => useToast())

    let handle: ReturnType<typeof toast>
    act(() => {
      handle = toast({ title: "Bye" })
    })
    act(() => {
      handle!.dismiss()
    })

    expect(result.current.toasts[0].open).toBe(false)
  })
})

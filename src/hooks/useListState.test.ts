import { renderHook, act } from "@testing-library/react"
import {
  ACTIVE_TODOS_KEY,
  ARCHIVED_TODOS_KEY,
  TITLE_KEY,
  DEFAULT_TITLE,
  useListState,
} from "./useListState"
import type { Todo } from "../chunky-types"

describe("useListState", () => {
  // setupTests.ts replaces localStorage with jest mocks, and that swap happens
  // before this file loads, so give these tests a working store of their own.
  let storedObj: Record<string, string> = {}

  beforeAll(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => storedObj[key] ?? null,
        setItem: (key: string, value: string) => {
          storedObj[key] = String(value)
        },
        removeItem: (key: string) => {
          const { [key]: _removed, ...restObj } = storedObj
          storedObj = restObj
        },
        clear: () => {
          storedObj = {}
        },
      },
    })
  })

  beforeEach(() => {
    storedObj = {}
  })

  const todo = (idInt: number, isCompleted: boolean): Todo => ({
    id: idInt,
    textStr: `Task ${String(idInt)}`,
    isCompleted,
    isSelected: false,
  })

  it("starts with the default title and empty lists", () => {
    const { result } = renderHook(() => useListState())

    expect(result.current.titleStr).toBe(DEFAULT_TITLE)
    expect(result.current.activeTodosArr).toEqual([])
    expect(result.current.archivedTodosArr).toEqual([])
    expect(result.current.isArchiveVisible).toBe(false)
  })

  it("starts from what is already stored", () => {
    storedObj[TITLE_KEY] = "Groceries"
    storedObj[ACTIVE_TODOS_KEY] = JSON.stringify([todo(1, false)])
    storedObj[ARCHIVED_TODOS_KEY] = JSON.stringify([todo(2, true)])

    const { result } = renderHook(() => useListState())

    expect(result.current.titleStr).toBe("Groceries")
    expect(result.current.activeTodosArr).toEqual([todo(1, false)])
    expect(result.current.archivedTodosArr).toEqual([todo(2, true)])
  })

  it("saves the title and both lists when they change", () => {
    const { result } = renderHook(() => useListState())

    act(() => {
      result.current.setTitleStr("Groceries")
      result.current.setActiveTodosArr([todo(1, false)])
    })

    expect(storedObj[TITLE_KEY]).toBe("Groceries")
    expect(JSON.parse(storedObj[ACTIVE_TODOS_KEY])).toEqual([todo(1, false)])
    expect(storedObj[ARCHIVED_TODOS_KEY]).toBe("[]")
  })

  it("moves the completed todos to the archive", () => {
    storedObj[ACTIVE_TODOS_KEY] = JSON.stringify([
      todo(1, true),
      todo(2, false),
    ])

    const { result } = renderHook(() => useListState())

    act(() => {
      result.current.archiveDone()
    })

    expect(result.current.activeTodosArr).toEqual([todo(2, false)])
    expect(result.current.archivedTodosArr).toEqual([todo(1, true)])
    expect(JSON.parse(storedObj[ARCHIVED_TODOS_KEY])).toEqual([todo(1, true)])
  })

  it("clears both lists", () => {
    storedObj[ACTIVE_TODOS_KEY] = JSON.stringify([todo(1, false)])
    storedObj[ARCHIVED_TODOS_KEY] = JSON.stringify([todo(2, true)])

    const { result } = renderHook(() => useListState())

    act(() => {
      result.current.clearAll()
    })

    expect(result.current.activeTodosArr).toEqual([])
    expect(result.current.archivedTodosArr).toEqual([])
    expect(storedObj[ACTIVE_TODOS_KEY]).toBe("[]")
    expect(storedObj[ARCHIVED_TODOS_KEY]).toBe("[]")
  })

  it("toggles the archive", () => {
    const { result } = renderHook(() => useListState())

    act(() => {
      result.current.setIsArchiveVisible(true)
    })

    expect(result.current.isArchiveVisible).toBe(true)
  })
})

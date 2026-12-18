import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { ActiveTodos } from "./ActiveTodos"
import { arrayMove } from "@dnd-kit/sortable"
import type { Todo } from "../../chunky-types"

// Create mock types for testing
interface MockDragEndEvent {
  active: { id: number }
  over: { id: number } | null
}

jest.mock("@dnd-kit/core", () => {
  const original = jest.requireActual("@dnd-kit/core")
  return {
    ...original,
    DndContext: ({
      children,
      onDragEnd,
    }: {
      children: React.ReactNode
      onDragEnd: (event: MockDragEndEvent) => void
    }) => {
      // Store the onDragEnd handler so we can call it in our tests
      ;(
        global as unknown as { mockDragEnd: (event: MockDragEndEvent) => void }
      ).mockDragEnd = onDragEnd
      return <div data-testid="dnd-context">{children}</div>
    },
  }
})

jest.mock("@dnd-kit/sortable", () => {
  const actual = jest.requireActual("@dnd-kit/sortable")
  return {
    ...actual,
    SortableContext: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="sortable-context">{children}</div>
    ),
    useSortable: () => ({
      attributes: {},
      listeners: {},
      setNodeRef: jest.fn(),
      transform: null,
      transition: null,
      isDragging: false,
    }),
  }
})

describe("ActiveTodos", () => {
  const mockTodosArr: Todo[] = [
    { id: 1, textStr: "Task 1", isCompleted: false, isSelected: false },
    { id: 2, textStr: "Task 2", isCompleted: false, isSelected: false },
    { id: 3, textStr: "Task 3", isCompleted: false, isSelected: false },
  ]

  let setActiveTodosArr: jest.Mock

  // The component uses the updater form, so run the updater on given state
  const applied = (
    updater: unknown,
    todosArr: Todo[] = mockTodosArr,
  ): Todo[] => (typeof updater === "function" ? updater(todosArr) : [])

  const lastUpdate = (todosArr: Todo[] = mockTodosArr): Todo[] =>
    applied(setActiveTodosArr.mock.calls.at(-1)?.[0], todosArr)

  const drag = (activeId: number, overId: number | null): void => {
    ;(
      global as unknown as { mockDragEnd: (event: MockDragEndEvent) => void }
    ).mockDragEnd({
      active: { id: activeId },
      over: overId ? { id: overId } : null,
    })
  }

  beforeEach(() => {
    setActiveTodosArr = jest.fn()
  })

  const renderList = (todosArr: Todo[] = mockTodosArr): void => {
    render(
      <ActiveTodos todosArr={todosArr} setActiveTodosArr={setActiveTodosArr} />,
    )
  }

  it("renders the todo list with correct number of items", () => {
    renderList()

    expect(screen.getAllByRole("listitem")).toHaveLength(mockTodosArr.length)
  })

  it("reorders with arrayMove when an item is dropped on another", () => {
    renderList()

    drag(1, 3)

    const expectedIds: number[] = arrayMove(mockTodosArr, 0, 2).map(
      (todo) => todo.id,
    )

    expect(lastUpdate().map((todo) => todo.id)).toEqual(expectedIds)
  })

  it("leaves the list alone when drag ends on the same item", () => {
    renderList()

    drag(2, 2)

    expect(setActiveTodosArr).not.toHaveBeenCalled()
  })

  it("leaves the list alone when the drag has no target", () => {
    renderList()

    drag(1, null)

    expect(setActiveTodosArr).not.toHaveBeenCalled()
  })

  it("reorders from the current array, not the prop it rendered with", () => {
    const initialTodosArr: Todo[] = [
      { id: 1, textStr: "Task 1", isCompleted: false, isSelected: false },
      { id: 2, textStr: "Task 2", isCompleted: false, isSelected: false },
      { id: 3, textStr: "Task 3", isCompleted: false, isSelected: false },
      { id: 4, textStr: "Task 4", isCompleted: false, isSelected: false },
    ]
    renderList(initialTodosArr)

    // Something else changed the list before the drop landed
    const currentTodosArr: Todo[] = arrayMove(initialTodosArr, 0, 3)

    drag(2, 4)

    // Read off the prop this would still be [1, 3, 4, 2]
    expect(currentTodosArr.map((todo) => todo.id)).toEqual([2, 3, 4, 1])
    expect(lastUpdate(currentTodosArr).map((todo) => todo.id)).toEqual([
      3, 4, 2, 1,
    ])
  })

  it("toggles completion of the clicked todo only", () => {
    renderList()

    fireEvent.click(screen.getAllByRole("button", { name: /mark as/i })[0])

    const updatedArr: Todo[] = lastUpdate()
    expect(updatedArr[0].isCompleted).toBe(true)
    expect(updatedArr[1].isCompleted).toBe(false)
    expect(updatedArr[2].isCompleted).toBe(false)
  })

  it("toggles the star of the clicked todo only", () => {
    renderList()

    fireEvent.click(screen.getAllByTitle("Select todo")[1])

    const updatedArr: Todo[] = lastUpdate()
    expect(updatedArr.map((todo) => todo.isSelected)).toEqual([
      false,
      true,
      false,
    ])
  })

  it("deletes the clicked todo", () => {
    renderList()

    fireEvent.click(screen.getAllByTitle("Delete todo")[0])

    expect(lastUpdate().map((todo) => todo.id)).toEqual([2, 3])
  })

  it("saves edited text on blur", () => {
    renderList()

    const span: HTMLElement = screen.getByText("Task 2")
    span.textContent = "Task 2 edited"
    fireEvent.blur(span)

    const updatedArr: Todo[] = lastUpdate()
    expect(updatedArr[1].textStr).toBe("Task 2 edited")
    expect(updatedArr[0].textStr).toBe("Task 1")
  })

  it("restores the original text when an edit is cleared or unchanged", () => {
    renderList()

    const span: HTMLElement = screen.getByText("Task 2")
    span.textContent = "   "
    fireEvent.blur(span)

    expect(setActiveTodosArr).not.toHaveBeenCalled()
    expect(span.textContent).toBe("Task 2")
  })

  it("keeps edits made while the drag handle is used", () => {
    // A drag on a list that has an edited item must not resurrect old text
    const editedTodosArr: Todo[] = [
      { id: 1, textStr: "Renamed", isCompleted: false, isSelected: false },
      { id: 2, textStr: "Task 2", isCompleted: false, isSelected: false },
    ]
    renderList(editedTodosArr)

    drag(1, 2)

    expect(lastUpdate(editedTodosArr).map((todo) => todo.textStr)).toEqual([
      "Task 2",
      "Renamed",
    ])
  })
})

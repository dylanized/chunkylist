import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { AddTodo } from "./AddTodo"
import type { Todo } from "../../chunky-types"

describe("AddTodo", () => {
  let todosArr: Todo[]
  let setActiveTodosArr: jest.Mock

  const lastCall = (): Todo[] => {
    // The component uses the updater form, so run the updater on current state
    const updater = setActiveTodosArr.mock.calls.at(-1)?.[0]
    return typeof updater === "function" ? updater(todosArr) : []
  }

  beforeEach(() => {
    todosArr = []
    setActiveTodosArr = jest.fn()
  })

  const typeInto = (textStr: string): HTMLInputElement => {
    const input: HTMLInputElement =
      screen.getByPlaceholderText("Add a new task")
    fireEvent.change(input, { target: { value: textStr } })
    return input
  }

  it("adds the typed text and clears the input when Add is clicked", () => {
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    const input: HTMLInputElement = typeInto("Buy milk")
    fireEvent.click(screen.getByRole("button", { name: /add/i }))

    expect(lastCall()).toEqual([
      {
        id: expect.any(Number),
        textStr: "Buy milk",
        isCompleted: false,
        isSelected: false,
      },
    ])
    expect(input.value).toBe("")
  })

  it("adds on Enter", () => {
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    const input: HTMLInputElement = typeInto("Ship release")
    fireEvent.keyDown(input, { key: "Enter" })

    expect(lastCall()[0].textStr).toBe("Ship release")
    expect(input.value).toBe("")
  })

  it("ignores other keys", () => {
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    const input: HTMLInputElement = typeInto("Buy milk")
    fireEvent.keyDown(input, { key: "a" })

    expect(setActiveTodosArr).not.toHaveBeenCalled()
  })

  it("does not add blank or whitespace-only text, and keeps what was typed", () => {
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    const button: HTMLElement = screen.getByRole("button", { name: /add/i })

    fireEvent.click(button)
    expect(setActiveTodosArr).not.toHaveBeenCalled()

    const input: HTMLInputElement = typeInto("   ")
    fireEvent.click(button)

    expect(setActiveTodosArr).not.toHaveBeenCalled()
    expect(input.value).toBe("   ")
  })

  it("appends to the existing todos", () => {
    todosArr = [
      {
        id: 1,
        textStr: "Existing",
        isCompleted: false,
        isSelected: false,
      },
    ]
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    typeInto("New one")
    fireEvent.click(screen.getByRole("button", { name: /add/i }))

    expect(lastCall().map((todo) => todo.textStr)).toEqual([
      "Existing",
      "New one",
    ])
  })

  it("trims the text it stores", () => {
    render(<AddTodo setActiveTodosArr={setActiveTodosArr} />)

    typeInto("  Buy milk  ")
    fireEvent.click(screen.getByRole("button", { name: /add/i }))

    expect(lastCall()[0].textStr).toBe("Buy milk")
  })
})

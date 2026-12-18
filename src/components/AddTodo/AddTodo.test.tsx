import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { AddTodo } from "./AddTodo"
import { AddTodoProps } from "../../chunky-types"

describe("AddTodo", () => {
  const mockProps: AddTodoProps = {
    onAddTodo: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("adds the typed text and clears the input when Add is clicked", () => {
    render(<AddTodo {...mockProps} />)

    const input: HTMLInputElement =
      screen.getByPlaceholderText("Add a new task")

    fireEvent.change(input, { target: { value: "Buy milk" } })
    fireEvent.click(screen.getByRole("button", { name: /add/i }))

    expect(mockProps.onAddTodo).toHaveBeenCalledWith("Buy milk")
    expect(input.value).toBe("")
  })

  it("adds on Enter", () => {
    render(<AddTodo {...mockProps} />)

    const input: HTMLInputElement =
      screen.getByPlaceholderText("Add a new task")

    fireEvent.change(input, { target: { value: "Ship release" } })
    fireEvent.keyDown(input, { key: "Enter" })

    expect(mockProps.onAddTodo).toHaveBeenCalledWith("Ship release")
    expect(input.value).toBe("")
  })

  it("ignores other keys", () => {
    render(<AddTodo {...mockProps} />)

    const input: HTMLInputElement =
      screen.getByPlaceholderText("Add a new task")

    fireEvent.change(input, { target: { value: "Buy milk" } })
    fireEvent.keyDown(input, { key: "a" })

    expect(mockProps.onAddTodo).not.toHaveBeenCalled()
  })

  it("does not add blank or whitespace-only text, and keeps what was typed", () => {
    render(<AddTodo {...mockProps} />)

    const input: HTMLInputElement =
      screen.getByPlaceholderText("Add a new task")
    const button: HTMLElement = screen.getByRole("button", { name: /add/i })

    fireEvent.click(button)
    expect(mockProps.onAddTodo).not.toHaveBeenCalled()

    fireEvent.change(input, { target: { value: "   " } })
    fireEvent.click(button)

    expect(mockProps.onAddTodo).not.toHaveBeenCalled()
    expect(input.value).toBe("   ")
  })
})

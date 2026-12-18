import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { ListTitle } from "./ListTitle"
import type { ListTitleProps } from "../../chunky-types"

describe("ListTitle", () => {
  const mockProps: ListTitleProps = {
    titleStr: "ChunkyList",
    onTitleChange: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders the title text", () => {
    render(<ListTitle {...mockProps} />)

    expect(screen.getByText("ChunkyList")).toBeInTheDocument()
  })

  it("reports the edited text on blur", () => {
    render(<ListTitle {...mockProps} />)

    const span: HTMLElement = screen.getByText("ChunkyList")
    span.textContent = "Groceries"
    fireEvent.blur(span)

    expect(mockProps.onTitleChange).toHaveBeenCalledWith("Groceries")
  })

  it("falls back to an empty string when the text is cleared", () => {
    render(<ListTitle {...mockProps} />)

    const span: HTMLElement = screen.getByText("ChunkyList")
    span.textContent = ""
    fireEvent.blur(span)

    expect(mockProps.onTitleChange).toHaveBeenCalledWith("")
  })

  it("blurs on Enter so the change is saved without clicking away", () => {
    render(<ListTitle {...mockProps} />)

    const span: HTMLElement = screen.getByText("ChunkyList")
    const blurSpy = jest.spyOn(span, "blur")

    fireEvent.keyDown(span, { key: "Enter" })

    expect(blurSpy).toHaveBeenCalled()
  })

  it("keeps typing through other keys", () => {
    render(<ListTitle {...mockProps} />)

    const span: HTMLElement = screen.getByText("ChunkyList")
    const blurSpy = jest.spyOn(span, "blur")

    fireEvent.keyDown(span, { key: "a" })

    expect(blurSpy).not.toHaveBeenCalled()
  })
})

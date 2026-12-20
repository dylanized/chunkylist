import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { AboutModal } from "./AboutModal"

describe("AboutModal", () => {
  it("says what the app is and where the list is kept", () => {
    render(<AboutModal onClose={jest.fn()} />)

    const dialog = screen.getByRole("dialog")

    expect(dialog).toHaveAttribute("aria-modal", "true")
    expect(dialog).toHaveTextContent("About ChunkyList")
    // &rsquo; in the markup, so the apostrophe is the curly one
    expect(dialog).toHaveTextContent(
      "This is a minimal todo-list app. Everything you type is saved to your own browser\u2019s local cache, so your list stays on this device and is not sent anywhere.",
    )
  })

  it("closes on the Close button, on Escape and on a click on the backdrop", () => {
    const onClose = jest.fn()
    render(<AboutModal onClose={onClose} />)

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(document, { key: "Escape" })
    expect(onClose).toHaveBeenCalledTimes(2)

    fireEvent.click(document.querySelector(".about-backdrop")!)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it("does not close on a click inside the dialog", () => {
    const onClose = jest.fn()
    render(<AboutModal onClose={onClose} />)

    fireEvent.click(screen.getByText("About ChunkyList"))

    expect(onClose).not.toHaveBeenCalled()
  })

  it("stops the page scrolling behind it while it is open", () => {
    const { unmount } = render(<AboutModal onClose={jest.fn()} />)

    expect(document.body.style.overflow).toBe("hidden")

    unmount()

    expect(document.body.style.overflow).toBe("")
  })
})

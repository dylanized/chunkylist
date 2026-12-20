import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import { ActionsMenu } from "./ActionsMenu"
import type { ActionsMenuProps } from "../../chunky-types"

describe("ActionsMenu", () => {
  const mockProps: ActionsMenuProps = {
    hasTodos: true,
    hasCompletedTodos: true,
    hasArchivedTodos: false,
    isArchiveVisible: false,
    onArchiveDone: jest.fn(),
    onToggleArchive: jest.fn(),
    onClearAll: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("shows Archive Done only when something is completed", () => {
    const { rerender } = render(<ActionsMenu {...mockProps} />)

    expect(screen.getByText("Archive Done")).toBeInTheDocument()

    rerender(<ActionsMenu {...mockProps} hasCompletedTodos={false} />)

    expect(screen.queryByText("Archive Done")).not.toBeInTheDocument()
  })

  it("shows Show Archive only when the archive has items, and toggles the label", () => {
    const { rerender } = render(<ActionsMenu {...mockProps} />)

    expect(screen.queryByText("Show Archive")).not.toBeInTheDocument()

    rerender(<ActionsMenu {...mockProps} hasArchivedTodos={true} />)

    expect(screen.getByText("Show Archive")).toBeInTheDocument()

    rerender(
      <ActionsMenu
        {...mockProps}
        hasArchivedTodos={true}
        isArchiveVisible={true}
      />,
    )

    expect(screen.getByText("Hide Archive")).toBeInTheDocument()
  })

  it("shows Clear All whenever there are todos, even with nothing completed", () => {
    render(
      <ActionsMenu
        {...mockProps}
        hasCompletedTodos={false}
        hasArchivedTodos={false}
      />,
    )

    expect(screen.getByText("Clear All")).toBeInTheDocument()
  })

  it("hides Clear All when there are no todos at all", () => {
    render(
      <ActionsMenu
        {...mockProps}
        hasTodos={false}
        hasCompletedTodos={false}
        hasArchivedTodos={false}
      />,
    )

    expect(screen.queryByText("Clear All")).not.toBeInTheDocument()
  })

  it("calls the matching handler for each action", () => {
    render(<ActionsMenu {...mockProps} hasArchivedTodos={true} />)

    fireEvent.click(screen.getByText("Archive Done"))
    expect(mockProps.onArchiveDone).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText("Show Archive"))
    expect(mockProps.onToggleArchive).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText("Clear All"))
    expect(mockProps.onClearAll).toHaveBeenCalledTimes(1)
  })

  it("renders no menu-active state, so only hover can open it", () => {
    render(<ActionsMenu {...mockProps} />)

    const wrapper: HTMLElement = document.querySelector(".kebab-menu-wrapper")!
    const icon: HTMLElement = document.querySelector(".kebab-icon")!

    expect(wrapper).not.toHaveClass("menu-active")

    fireEvent.click(icon)

    expect(wrapper).not.toHaveClass("menu-active")
  })

  it("offers About App even when the list is empty", () => {
    render(
      <ActionsMenu
        {...mockProps}
        hasTodos={false}
        hasCompletedTodos={false}
        hasArchivedTodos={false}
      />,
    )

    // The list actions are gone with the todos; About is not one of them
    expect(screen.queryByText("Clear All")).not.toBeInTheDocument()
    expect(screen.queryByText("Archive Done")).not.toBeInTheDocument()
    expect(screen.getByText("About App")).toBeInTheDocument()
  })

  it("opens the About dialog and closes it again", () => {
    render(<ActionsMenu {...mockProps} />)

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    fireEvent.click(screen.getByText("About App"))

    const dialog = screen.getByRole("dialog")
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveTextContent("minimal todo-list app")
    expect(dialog).toHaveTextContent("local cache")

    fireEvent.click(screen.getByRole("button", { name: "Close" }))

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})

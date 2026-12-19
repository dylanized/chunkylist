import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faEllipsisH,
  faArchive,
  faEye,
  faTrash,
} from "@fortawesome/free-solid-svg-icons"
import { useState } from "react"
import type { ActionsMenuProps } from "../../chunky-types"

export function ActionsMenu({
  hasTodos,
  hasCompletedTodos,
  hasArchivedTodos,
  isArchiveVisible,
  onArchiveDone,
  onToggleArchive,
  onClearAll,
}: ActionsMenuProps): React.JSX.Element {
  // Hover opens the menu (CSS). A click or a tap on the icon closes it again,
  // and a second click or tap on the icon opens it again. A tap leaves :hover
  // set on the wrapper, so a flag on the icon has to shut it and outlast the
  // click. Pressing down clears the flag, so a press on a shut menu opens it;
  // the pointer leaving clears it, so hovering does too. The flag is only set
  // by a press that lands on an open menu: on a phone the browser runs the
  // tap's mouse events and the click after the menu has shown, so the tap that
  // opens it does not shut it.
  const [isClosedOnIcon, setIsClosedOnIcon] = useState(false)

  return (
    <div
      className="kebab-menu-wrapper"
      onMouseDown={() => {
        setIsClosedOnIcon(false)
      }}
      onMouseLeave={() => {
        setIsClosedOnIcon(false)
      }}
      onClick={(event) => {
        // Only a click that lands on the icon, not on an item in the card.
        const target = event.target as Element
        const popover = target.closest(".kebab-menu-wrapper")?.lastElementChild
        const wasOpen =
          popover !== null &&
          popover !== undefined &&
          getComputedStyle(popover).visibility === "visible"
        if (wasOpen && target.closest(".kebab-icon") !== null) {
          setIsClosedOnIcon(true)
        }
      }}
    >
      <FontAwesomeIcon
        icon={faEllipsisH}
        className="kebab-icon"
        data-menu-closed={isClosedOnIcon ? "true" : undefined}
      />
      <div className="kebab-popover" hidden={!hasTodos}>
        {hasCompletedTodos && (
          <div
            className="kebab-menu-item archive-done-item"
            onClick={onArchiveDone}
          >
            <FontAwesomeIcon icon={faArchive} /> Archive Done
          </div>
        )}
        {hasArchivedTodos && (
          <div
            className="kebab-menu-item show-archive-item"
            onClick={onToggleArchive}
          >
            <FontAwesomeIcon icon={faEye} />{" "}
            {isArchiveVisible ? "Hide Archive" : "Show Archive"}
          </div>
        )}
        {hasTodos && (
          <div className="kebab-menu-item clear-all-item" onClick={onClearAll}>
            <FontAwesomeIcon icon={faTrash} /> Clear All
          </div>
        )}
      </div>
    </div>
  )
}

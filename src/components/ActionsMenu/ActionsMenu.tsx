import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faEllipsisH,
  faArchive,
  faEye,
  faTrash,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons"
import { useState } from "react"
import type { ActionsMenuProps } from "../../chunky-types"
import { AboutModal } from "../AboutModal/AboutModal"

export function ActionsMenu({
  hasTodos,
  hasCompletedTodos,
  hasArchivedTodos,
  isArchiveVisible,
  onArchiveDone,
  onToggleArchive,
  onClearAll,
}: ActionsMenuProps): React.JSX.Element {
  // Hover opens the menu (CSS) and a click on the icon does nothing. A tap on
  // a phone has no hover to leave, so a tap on the icon has to close the menu:
  // the flag is only set on a touch screen. A tap leaves :hover set on the
  // wrapper, so the flag has to outlast the click; pressing down or the pointer
  // leaving clears it, so a tap on a shut menu opens it. It is only set by a
  // press that lands on an open menu: the browser runs the tap's mouse events
  // and the click after the menu has shown, so the tap that opens it does not
  // shut it.
  const [isClosedOnIcon, setIsClosedOnIcon] = useState(false)
  // About needs no list, so it is not gated with the list actions and the
  // dialog is mounted only while it is open.
  const [isAboutOpen, setIsAboutOpen] = useState(false)

  return (
    <>
      <div
        className="kebab-menu-wrapper"
        onMouseDown={() => {
          setIsClosedOnIcon(false)
        }}
        onMouseLeave={() => {
          setIsClosedOnIcon(false)
        }}
        onClick={(event) => {
          // A click on a desktop does nothing; only a tap on a touch screen
          // closes the menu.
          const isTouchScreen =
            typeof window.matchMedia === "function" &&
            window.matchMedia("(hover: none) and (pointer: coarse)").matches
          if (!isTouchScreen) {
            return
          }
          // Only a click that lands on the icon, not on an item in the card.
          const target = event.target as Element
          const popover = document.querySelector(".kebab-popover")
          const wasOpen =
            popover !== null &&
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
        <div className="kebab-popover">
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
            <div
              className="kebab-menu-item clear-all-item"
              onClick={onClearAll}
            >
              <FontAwesomeIcon icon={faTrash} /> Clear All
            </div>
          )}
          <div
            className="kebab-menu-item about-app-item"
            onClick={() => {
              setIsAboutOpen(true)
            }}
          >
            <FontAwesomeIcon icon={faCircleInfo} /> About App
          </div>
        </div>
      </div>
      {isAboutOpen && (
        <AboutModal
          onClose={() => {
            setIsAboutOpen(false)
          }}
        />
      )}
    </>
  )
}

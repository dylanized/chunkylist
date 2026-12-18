import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faEllipsisH,
  faArchive,
  faEye,
  faTrash,
} from "@fortawesome/free-solid-svg-icons"
import { ActionsMenuProps } from "../chunky-types"

export function ActionsMenu({
  hasCompletedTodos,
  hasArchivedTodos,
  isArchiveVisible,
  onArchiveDone,
  onToggleArchive,
  onClearAll,
}: ActionsMenuProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false)

  return (
    <div className={`kebab-menu-wrapper ${isMenuVisible ? "menu-active" : ""}`}>
      <FontAwesomeIcon
        icon={faEllipsisH}
        className="kebab-icon"
        onClick={(e) => {
          e.stopPropagation()
          setIsMenuVisible(!isMenuVisible)
        }}
      />
      <div
        className="kebab-popover"
        hidden={!hasCompletedTodos && !hasArchivedTodos}
      >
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
        {(hasCompletedTodos || hasArchivedTodos) && (
          <div className="kebab-menu-item clear-all-item" onClick={onClearAll}>
            <FontAwesomeIcon icon={faTrash} /> Clear All
          </div>
        )}
      </div>
    </div>
  )
}

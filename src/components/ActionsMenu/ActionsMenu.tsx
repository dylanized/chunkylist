import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faEllipsisH,
  faArchive,
  faEye,
  faTrash,
} from "@fortawesome/free-solid-svg-icons"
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
  return (
    <div className="kebab-menu-wrapper">
      <FontAwesomeIcon icon={faEllipsisH} className="kebab-icon" />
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

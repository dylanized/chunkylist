import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faSquareCheck } from "@fortawesome/free-solid-svg-icons"
import type { ListTitleProps } from "../../chunky-types"

export function ListTitle({
  titleStr,
  onTitleChange,
}: ListTitleProps): React.JSX.Element {
  return (
    <div className="title-container">
      <h1>
        <span
          contentEditable
          suppressContentEditableWarning={true}
          spellCheck={false}
          onBlur={(e) => {
            onTitleChange(e.currentTarget.textContent ?? "")
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              e.currentTarget.blur()
            }
          }}
        >
          {titleStr}
        </span>
        <FontAwesomeIcon icon={faSquareCheck} className="title-icon" />
      </h1>
    </div>
  )
}

import { useState, ChangeEvent } from "react"
import { Todo } from "../../chunky-types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPlus } from "@fortawesome/free-solid-svg-icons"
import { AddTodoProps } from "../../chunky-types"

export function AddTodo({ setActiveTodosArr }: AddTodoProps) {
  const [newTodoStr, setNewTodoStr] = useState("")

  const addTodo = (): void => {
    const textStr: string = newTodoStr.trim()
    if (textStr === "") return

    // Build from the current array inside the updater, so a second add in the
    // same tick cannot overwrite the first one.
    setActiveTodosArr((currentTodosArr: Todo[]) => [
      ...currentTodosArr,
      {
        id: Date.now(),
        textStr,
        isCompleted: false,
        isSelected: false,
      },
    ])
    setNewTodoStr("")
  }

  return (
    <div className="add-todo">
      <input
        type="text"
        value={newTodoStr}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          setNewTodoStr(e.target.value)
        }
        placeholder="Add a new task"
        onKeyDown={(e) => {
          // Enter submits; preventDefault stops any form or default submit path
          if (e.key === "Enter") {
            e.preventDefault()
            addTodo()
          }
        }}
      />
      <button onClick={addTodo}>
        <FontAwesomeIcon icon={faPlus} /> Add
      </button>
    </div>
  )
}

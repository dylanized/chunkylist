import { useState, ChangeEvent } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPlus } from "@fortawesome/free-solid-svg-icons"
import { AddTodoProps } from "../../chunky-types"

export function AddTodo({ onAddTodo }: AddTodoProps) {
  const [newTodoStr, setNewTodoStr] = useState("")

  const addTodo = (): void => {
    if (newTodoStr.trim() === "") return

    onAddTodo(newTodoStr)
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

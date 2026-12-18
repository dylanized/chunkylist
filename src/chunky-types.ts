import type { Dispatch, SetStateAction } from "react"

// Interfaces

// What useListState hands back to the component that renders the list
export interface UseListStateResult {
  isArchiveVisible: boolean
  setIsArchiveVisible: Dispatch<SetStateAction<boolean>>
  titleStr: string
  setTitleStr: Dispatch<SetStateAction<string>>
  activeTodosArr: Todo[]
  setActiveTodosArr: Dispatch<SetStateAction<Todo[]>>
  archivedTodosArr: Todo[]
  archiveDone: () => void
  clearAll: () => void
}

export interface ActiveTodosProps {
  todosArr: Todo[]
  setActiveTodosArr: Dispatch<SetStateAction<Todo[]>>
}

export interface ArchivedTodosProps {
  todosArr: Todo[]
}

export interface AddTodoProps {
  setActiveTodosArr: Dispatch<SetStateAction<Todo[]>>
}

export interface ListTitleProps {
  titleStr: string
  onTitleChange: (titleStr: string) => void
}

export interface ActionsMenuProps {
  hasTodos: boolean
  hasCompletedTodos: boolean
  hasArchivedTodos: boolean
  isArchiveVisible: boolean
  onArchiveDone: () => void
  onToggleArchive: () => void
  onClearAll: () => void
}

export interface Todo {
  id: number
  textStr: string
  isCompleted: boolean
  isSelected: boolean
}

// Records

export type FlexibleObject = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// Types

export type TodoAction =
  | { type: "add"; payload: { text: string } }
  | { type: "delete"; payload: { id: number } }
  | { type: "toggle"; payload: { id: number } }
  | { type: "clearAll" }
  | { type: "archiveDone" }
  | { type: "edit"; payload: { id: number } }
  | { type: "editSubmit"; payload: { id: number; text: string } }

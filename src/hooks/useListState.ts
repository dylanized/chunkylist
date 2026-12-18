import { useState, useEffect } from "react"
import type { Todo, UseListStateResult } from "../chunky-types"

// Storage keys for the list
export const ACTIVE_TODOS_KEY = "chunkylist-todos"
export const ARCHIVED_TODOS_KEY = "chunkylist-completed"
export const TITLE_KEY = "chunkylist-title"
export const DEFAULT_TITLE = "ChunkyList"

// Read a saved list back, falling back to an empty list when there is nothing
// stored yet
export const loadTodos = (storageKey: string): Todo[] => {
  const optionalSavedStr: string | null = localStorage.getItem(storageKey)
  return optionalSavedStr ? (JSON.parse(optionalSavedStr) as Todo[]) : []
}

// Save the whole list state, so a reload puts it back as it was
export const saveList = (
  titleStr: string,
  activeTodosArr: Todo[],
  archivedTodosArr: Todo[],
): void => {
  localStorage.setItem(TITLE_KEY, titleStr)
  localStorage.setItem(ACTIVE_TODOS_KEY, JSON.stringify(activeTodosArr))
  localStorage.setItem(ARCHIVED_TODOS_KEY, JSON.stringify(archivedTodosArr))
}

// Move every completed todo to the archived list, keeping the archived order
export const archiveCompleted = (
  activeTodosArr: Todo[],
  archivedTodosArr: Todo[],
): { activeTodosArr: Todo[]; archivedTodosArr: Todo[] } => ({
  activeTodosArr: activeTodosArr.filter((todo) => !todo.isCompleted),
  archivedTodosArr: [
    ...archivedTodosArr,
    ...activeTodosArr.filter((todo) => todo.isCompleted),
  ],
})

// The list's state, its storage, and the two actions that touch both lists
export function useListState(): UseListStateResult {
  const [isArchiveVisible, setIsArchiveVisible] = useState(false)
  const [titleStr, setTitleStr] = useState<string>(() => {
    const optionalSavedStr: string | null = localStorage.getItem(TITLE_KEY)
    return optionalSavedStr ?? DEFAULT_TITLE
  })

  // Load the saved lists, then keep them in localstorage as they change
  const [activeTodosArr, setActiveTodosArr] = useState<Todo[]>(() =>
    loadTodos(ACTIVE_TODOS_KEY),
  )
  const [archivedTodosArr, setArchivedTodosArr] = useState<Todo[]>(() =>
    loadTodos(ARCHIVED_TODOS_KEY),
  )

  useEffect(() => {
    saveList(titleStr, activeTodosArr, archivedTodosArr)
  }, [titleStr, activeTodosArr, archivedTodosArr])

  const archiveDone = (): void => {
    const archivedState = archiveCompleted(activeTodosArr, archivedTodosArr)
    setActiveTodosArr(archivedState.activeTodosArr)
    setArchivedTodosArr(archivedState.archivedTodosArr)
  }

  const clearAll = (): void => {
    setActiveTodosArr([])
    setArchivedTodosArr([])
  }

  return {
    isArchiveVisible,
    setIsArchiveVisible,
    titleStr,
    setTitleStr,
    activeTodosArr,
    setActiveTodosArr,
    archivedTodosArr,
    archiveDone,
    clearAll,
  }
}

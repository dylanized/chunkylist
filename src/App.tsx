import { ActionsMenu } from "./components/ActionsMenu/ActionsMenu"
import { AddTodo } from "./components/AddTodo/AddTodo"
import { ActiveTodos } from "./components/ActiveTodos/ActiveTodos"
import { ArchivedTodos } from "./components/ArchivedTodos/ArchivedTodos"
import { ListTitle } from "./components/ListTitle/ListTitle"
import { useListState } from "./hooks/useListState"
import "./App.css"

// Define the main App component
function App(): React.JSX.Element {
  const {
    isArchiveVisible,
    setIsArchiveVisible,
    titleStr,
    setTitleStr,
    activeTodosArr,
    setActiveTodosArr,
    archivedTodosArr,
    archiveDone,
    clearAll,
  } = useListState()

  return (
    <div className="container">
      <ActionsMenu
        hasTodos={activeTodosArr.length > 0 || archivedTodosArr.length > 0}
        hasCompletedTodos={activeTodosArr.some((todo) => todo.isCompleted)}
        hasArchivedTodos={archivedTodosArr.length > 0}
        isArchiveVisible={isArchiveVisible}
        onArchiveDone={archiveDone}
        onToggleArchive={() => {
          setIsArchiveVisible(!isArchiveVisible)
        }}
        onClearAll={clearAll}
      />
      <ListTitle titleStr={titleStr} onTitleChange={setTitleStr} />

      <ActiveTodos
        todosArr={activeTodosArr}
        setActiveTodosArr={setActiveTodosArr}
      />

      <AddTodo setActiveTodosArr={setActiveTodosArr} />

      {isArchiveVisible && archivedTodosArr.length > 0 && (
        <ArchivedTodos todosArr={archivedTodosArr} />
      )}
    </div>
  )
}

export default App

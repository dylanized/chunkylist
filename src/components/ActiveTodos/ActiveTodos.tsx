import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faCircle,
  faCircleCheck,
  faStar as faStarRegular,
} from "@fortawesome/free-regular-svg-icons"
import {
  faTrash,
  faGripVertical,
  faStar as faStarSolid,
} from "@fortawesome/free-solid-svg-icons"
import type { ActiveTodosProps, Todo } from "../../chunky-types"
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

interface SortableTodoItemProps {
  todo: Todo
  setActiveTodosArr: React.Dispatch<React.SetStateAction<Todo[]>>
}

// Apply a change to one todo, leaving the others untouched. Built from the
// current array inside the updater, so handlers never work from stale state.
const updateTodo = (
  setActiveTodosArr: React.Dispatch<React.SetStateAction<Todo[]>>,
  idInt: number,
  changes: Partial<Todo>,
): void => {
  setActiveTodosArr((currentTodosArr: Todo[]) =>
    currentTodosArr.map((todo) =>
      todo.id === idInt ? { ...todo, ...changes } : todo,
    ),
  )
}

export function ActiveTodos({
  todosArr,
  setActiveTodosArr,
}: ActiveTodosProps): React.JSX.Element {
  // A finger starts a drag on the drag handle with a short hold, so a swipe
  // that starts on the row scrolls the list instead of picking it up. The
  // mouse keeps its instant drag: it has no scrolling gesture to compete with.
  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 8 },
    }),
  )

  const handleDragEnd = (
    activeId: number,
    overId: number | undefined,
  ): void => {
    if (overId === undefined || activeId === overId) return

    setActiveTodosArr((currentTodosArr: Todo[]) => {
      const oldIndex: number = currentTodosArr.findIndex(
        (todo) => todo.id === activeId,
      )
      const newIndex: number = currentTodosArr.findIndex(
        (todo) => todo.id === overId,
      )
      if (oldIndex === -1 || newIndex === -1) return currentTodosArr

      return arrayMove(currentTodosArr, oldIndex, newIndex)
    })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={(event) => {
        const { active, over } = event
        handleDragEnd(active.id as number, over?.id as number | undefined)
      }}
    >
      <SortableContext
        items={todosArr.map((todo) => todo.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="todo-list">
          {todosArr.map((todo) => (
            <SortableTodoItem
              key={todo.id}
              todo={todo}
              setActiveTodosArr={setActiveTodosArr}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function SortableTodoItem({
  todo,
  setActiveTodosArr,
}: SortableTodoItemProps): React.JSX.Element {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id })

  // dnd-kit asks for a row that shifts to make room for the dragged one with a
  // scaleY, which squashes its text: a three-line row going to one line's height
  // is scaled to 0.385. Rows only need to move, so every transform keeps the
  // translation and pins the scale at 1. Vertical reordering never uses the x.
  const move =
    transform === null
      ? null
      : { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 }

  const style = {
    transform: CSS.Transform.toString(move),
    transition,
    opacity: 1,
    boxShadow: isDragging ? "0 0 10px rgba(192, 192, 192, 0.7)" : "none",
  } as React.CSSProperties

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`${todo.isCompleted ? "completed" : ""} ${todo.isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}
      role="listitem"
    >
      <div
        className="todo-left"
        onClick={(e) => {
          e.stopPropagation()
          updateTodo(setActiveTodosArr, todo.id, {
            isCompleted: !todo.isCompleted,
          })
        }}
        role="button"
        aria-label={
          todo.isCompleted ? "Mark as incomplete" : "Mark as complete"
        }
      >
        <button className="checkbox-btn">
          <FontAwesomeIcon
            icon={todo.isCompleted ? faCircleCheck : faCircle}
            className={todo.isCompleted ? "completed" : ""}
          />
        </button>
      </div>
      <div className="todo-text">
        <span
          contentEditable
          suppressContentEditableWarning={true}
          spellCheck={false}
          onBlur={(e) => {
            const newText = e.currentTarget.textContent ?? ""
            if (newText.trim() !== "" && newText !== todo.textStr) {
              updateTodo(setActiveTodosArr, todo.id, { textStr: newText })
            } else {
              // Reset to original text if empty or unchanged
              e.currentTarget.textContent = todo.textStr
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              e.currentTarget.blur()
            }
          }}
        >
          {todo.textStr}
        </span>
      </div>
      <div className="item-actions">
        <button
          className="star-btn"
          onClick={() => {
            updateTodo(setActiveTodosArr, todo.id, {
              isSelected: !todo.isSelected,
            })
          }}
          title="Select todo"
        >
          <FontAwesomeIcon
            icon={todo.isSelected ? faStarSolid : faStarRegular}
          />
        </button>
        <button
          className="delete-btn"
          onClick={() => {
            setActiveTodosArr((currentTodosArr: Todo[]) =>
              currentTodosArr.filter((item) => item.id !== todo.id),
            )
          }}
          title="Delete todo"
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
        <span
          className="drag-handle"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <FontAwesomeIcon icon={faGripVertical} />
        </span>
      </div>
    </li>
  )
}

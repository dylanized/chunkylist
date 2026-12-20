import { useEffect } from "react"

export interface AboutModalProps {
  onClose: () => void
}

// The app's one dialog: what this thing is and where the list is kept. It is
// rendered only while it is open, so mounting is showing it.
export function AboutModal({ onClose }: AboutModalProps): React.JSX.Element {
  // A dialog owns the keyboard while it is up: Escape closes it, and the page
  // behind it must not scroll away under the pointer.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return (): void => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="about-backdrop"
      onClick={(event) => {
        // Only a click on the backdrop itself closes the dialog, not a click
        // inside the panel that bubbles up to it.
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="about-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
      >
        <h2 id="about-title">About ChunkyList</h2>
        <p>
          This is a minimal todo-list app. Everything you type is saved to your
          own browser&rsquo;s local cache, so your list stays on this device and
          is not sent anywhere.
        </p>
        <button type="button" className="about-close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.tsx"

const rootEl: HTMLElement | null = document.getElementById("root")

if (!rootEl) {
  throw new Error("No #root element to mount the app on")
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

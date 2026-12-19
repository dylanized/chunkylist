import { test, expect, type Page } from "@playwright/test"

// --color-show-archive in App.css
const SHOW_ARCHIVE = "rgb(33, 150, 243)"

const addTodo = async (page: Page, text: string): Promise<void> => {
  await page.addInitScript(() => {
    localStorage.clear()
  })
  await page.goto("/")
  await page.getByPlaceholder("Add a new task").fill(text)
  await page.getByRole("button", { name: "Add" }).click()
}

test.describe("the drag handle", () => {
  // Hover needs a mouse, so both projects run these with one.
  test.use({
    viewport: { width: 1280, height: 720 },
    isMobile: false,
    hasTouch: false,
  })

  test("turns the show-archive color on hover", async ({ page }) => {
    await addTodo(page, "Move me")
    const row = page.locator(".todo-list:not(.completed-list) li").first()
    const handle = row.locator(".drag-handle")

    await expect(handle).not.toHaveCSS("color", SHOW_ARCHIVE)
    await handle.hover()
    await expect(handle).toHaveCSS("color", SHOW_ARCHIVE)
  })

  test("turns the show-archive color while pressed", async ({ page }) => {
    await addTodo(page, "Move me")
    const handle = page
      .locator(".todo-list:not(.completed-list) li")
      .first()
      .locator(".drag-handle")

    await handle.hover()
    await page.mouse.down()
    await expect(handle).toHaveCSS("color", SHOW_ARCHIVE)
    await expect(handle).toHaveCSS("opacity", "1")
    await page.mouse.up()
  })
})

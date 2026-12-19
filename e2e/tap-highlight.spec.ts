import { test, expect, type Locator, type Page } from "@playwright/test"

const TRANSPARENT = "rgba(0, 0, 0, 0)"

const addTodo = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    localStorage.clear()
  })
  await page.goto("/")
  await page.getByPlaceholder("Add a new task").fill("Tap me")
  await page.getByRole("button", { name: "Add" }).click()
}

const expectNoHighlight = async (control: Locator): Promise<void> => {
  await control.focus()
  await expect(control).toBeFocused()
  await expect(control).toHaveCSS("background-color", TRANSPARENT)
  await expect(control).toHaveCSS("-webkit-tap-highlight-color", TRANSPARENT)
  await expect(control).toHaveCSS("outline-style", "none")
}

test.describe("focus on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "touch layout only")
  })

  test("keeps the kebab icon background transparent", async ({ page }) => {
    await addTodo(page)
    // An svg takes no keyboard focus; a tap is what draws the highlight.
    const icon = page.locator(".kebab-icon")
    await icon.tap()
    await expect(icon).toHaveCSS("-webkit-tap-highlight-color", TRANSPARENT)
    await expect(icon).toHaveCSS("background-color", TRANSPARENT)
    await expect(icon).toHaveCSS("outline-style", "none")
  })

  test("keeps the action icons background transparent", async ({ page }) => {
    await addTodo(page)
    const row = page.locator(".todo-list:not(.completed-list) li").first()
    for (const selector of [
      ".star-btn",
      ".delete-btn",
      ".drag-handle",
      ".checkbox-btn",
    ]) {
      await expectNoHighlight(row.locator(selector))
    }
  })

  test("keeps a focused star gray, not yellow", async ({ page }) => {
    await addTodo(page)
    const star = page
      .locator(".todo-list:not(.completed-list) li")
      .first()
      .locator(".star-btn")
    await star.focus()
    await expect(star).toBeFocused()
    await expect(star).toHaveCSS("color", "rgb(153, 153, 153)")
  })

  test("turns the drag handle blue only while pressed", async ({ page }) => {
    await addTodo(page)
    const handle = page
      .locator(".todo-list:not(.completed-list) li")
      .first()
      .locator(".drag-handle")
    await handle.focus()
    await expect(handle).toBeFocused()
    await expect(handle).not.toHaveCSS("color", "rgb(33, 150, 243)")
  })
})

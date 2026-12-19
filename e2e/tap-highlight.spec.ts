import {
  devices,
  test,
  expect,
  type Locator,
  type Page,
} from "@playwright/test"

// Every test here is about the touch layout, so each one runs on a phone
// whichever project it is in. The browser type cannot change inside a group.
const { defaultBrowserType: _browser, ...phone } = devices["Pixel 7"]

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
  test.use(phone)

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

  test("keeps the Add button free of a tap highlight", async ({ page }) => {
    await addTodo(page)
    const add = page.getByRole("button", { name: "Add" })
    await add.focus()
    await expect(add).toBeFocused()
    await expect(add).toHaveCSS("-webkit-tap-highlight-color", TRANSPARENT)
    await expect(add).toHaveCSS("outline-style", "none")
    await expect(add).toHaveCSS("background-color", "rgb(76, 175, 80)")
  })

  test("keeps the completed icon background transparent", async ({ page }) => {
    await addTodo(page)
    await page.getByRole("button", { name: "Mark as complete" }).click()
    // The kebab menu opens on hover or tap; tap it, then pick the items.
    await page.locator(".kebab-icon").tap()
    await page.getByText("Archive Done").tap()
    await page.locator(".kebab-icon").tap()
    await page.getByText("Show Archive").tap()

    const done = page.locator(".completed-list .checkbox-btn").first()
    await expect(done).toBeVisible()
    await expectNoHighlight(done)
    await expect(done.locator("svg")).toHaveCSS(
      "-webkit-tap-highlight-color",
      TRANSPARENT,
    )
  })

  test("keeps the tapped completed row free of a highlight", async ({
    page,
  }) => {
    await addTodo(page)
    await page.getByRole("button", { name: "Mark as complete" }).tap()
    const row = page.locator(".todo-list:not(.completed-list) li").first()
    await expect(row).toHaveClass(/completed/)
    for (const target of [
      row,
      row.locator(".todo-left"),
      row.locator(".checkbox-btn"),
      row.locator(".checkbox-btn svg"),
    ]) {
      await expect(target).toHaveCSS("-webkit-tap-highlight-color", TRANSPARENT)
    }
    await expect(row.locator(".checkbox-btn")).toHaveCSS(
      "background-color",
      TRANSPARENT,
    )
    await expect(row.locator(".checkbox-btn")).toHaveCSS(
      "outline-style",
      "none",
    )
  })
})

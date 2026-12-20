import { test, expect, type Locator, type Page } from "@playwright/test"

// The app keeps its list in localstorage, so every test starts from a clean one
// and only ever sees what it adds itself.
const startEmpty = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    // A flag rather than a plain clear: an init script runs on every navigation,
    // so a bare clear would also wipe the list a reload is meant to keep.
    if (sessionStorage.getItem("e2e-started") === null) {
      localStorage.clear()
      sessionStorage.setItem("e2e-started", "1")
    }
  })
  await page.goto("/")
}

const addTodo = async (page: Page, text: string): Promise<void> => {
  await page.getByPlaceholder("Add a new task").fill(text)
  await page.getByRole("button", { name: "Add" }).click()
}

const todoItems = (page: Page): Locator =>
  page.locator(".todo-list:not(.completed-list) li")

const openMenu = async (page: Page): Promise<void> => {
  await page.locator(".kebab-menu-wrapper").hover()
  await expect(page.locator(".kebab-popover")).toBeVisible()
}

test.describe("the list", () => {
  test("starts empty, with nothing to act on", async ({ page }) => {
    await startEmpty(page)

    await expect(todoItems(page)).toHaveCount(0)
    await expect(page.getByPlaceholder("Add a new task")).toBeVisible()
    await expect(page.locator("h1 span")).toHaveText("ChunkyList")
  })

  test("adds a todo with the button and with Enter", async ({ page }) => {
    await startEmpty(page)

    await addTodo(page, "Buy milk")
    await page.getByPlaceholder("Add a new task").fill("Walk the dog")
    await page.getByPlaceholder("Add a new task").press("Enter")

    await expect(todoItems(page)).toHaveText(["Buy milk", "Walk the dog"])
    // The box empties itself after each add
    await expect(page.getByPlaceholder("Add a new task")).toHaveValue("")
  })

  test("ignores an empty or blank todo", async ({ page }) => {
    await startEmpty(page)

    await page.getByRole("button", { name: "Add" }).click()
    await page.getByPlaceholder("Add a new task").fill("   ")
    await page.getByRole("button", { name: "Add" }).click()

    await expect(todoItems(page)).toHaveCount(0)
  })

  test("marks a todo complete and back", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    await page.getByRole("button", { name: "Mark as complete" }).click()
    await expect(todoItems(page).first()).toHaveClass(/completed/)

    await page.getByRole("button", { name: "Mark as incomplete" }).click()
    await expect(todoItems(page).first()).not.toHaveClass(/completed/)
  })

  test("deletes a todo", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")
    await addTodo(page, "Walk the dog")

    await todoItems(page).first().getByTitle("Delete todo").click()

    await expect(todoItems(page)).toHaveText(["Walk the dog"])
  })

  test("stars a todo", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    await todoItems(page).first().getByTitle("Select todo").click()

    await expect(todoItems(page).first()).toHaveClass(/selected/)
  })

  test("renames a todo", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    const text = todoItems(page).first().locator(".todo-text span")
    await text.click()
    await text.fill("Buy oat milk")
    await text.press("Enter")

    await expect(todoItems(page).first()).toContainText("Buy oat milk")
  })

  test("keeps the list across a reload", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")
    await todoItems(page).first().getByTitle("Select todo").click()

    await page.reload()

    await expect(todoItems(page)).toHaveText(["Buy milk"])
    await expect(todoItems(page).first()).toHaveClass(/selected/)
  })

  test("renames the list and keeps the new title", async ({ page }) => {
    await startEmpty(page)

    const title = page.locator("h1 span")
    await title.click()
    await title.fill("Groceries")
    await title.press("Enter")
    await page.reload()

    await expect(page.locator("h1 span")).toHaveText("Groceries")
  })
})

test.describe("the actions menu", () => {
  test("stays shut until the icon is hovered", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    await expect(page.locator(".kebab-popover")).toBeHidden()

    await openMenu(page)
    await expect(page.getByText("Clear All")).toBeVisible()
  })

  test("ignores a click on the icon", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    const icon = page.locator(".kebab-icon")

    // The menu opens on hover; a click on a desktop does nothing, so it stays
    // open while the pointer is still on the icon.
    await openMenu(page)
    await icon.click()
    await expect(page.locator(".kebab-popover")).toBeVisible()

    // And the pointer leaving is what closes it
    await page.mouse.move(10, 400)
    await expect(page.locator(".kebab-popover")).toBeHidden()

    // A click on a shut menu does not open it either
    await page.mouse.move(10, 400)
    await icon.click()
    await expect(page.locator(".kebab-popover")).toBeHidden()
  })

  test("archives the completed todos and can show them again", async ({
    page,
  }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")
    await addTodo(page, "Walk the dog")
    await todoItems(page)
      .first()
      .getByRole("button", { name: "Mark as complete" })
      .click()

    await openMenu(page)
    await page.getByText("Archive Done").click()

    // Only the unfinished todo is left in the list
    await expect(todoItems(page)).toHaveText(["Walk the dog"])

    await openMenu(page)
    await page.getByText("Show Archive").click()
    await expect(page.locator(".completed-list li")).toHaveText(["Buy milk"])

    await openMenu(page)
    await page.getByText("Hide Archive").click()
    await expect(page.locator(".completed-list")).toHaveCount(0)
  })

  test("clears every todo", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")
    await addTodo(page, "Walk the dog")

    await openMenu(page)
    await page.getByText("Clear All").click()

    await expect(todoItems(page)).toHaveCount(0)
  })

  test("opens the About dialog and closes it again", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    await openMenu(page)
    await page.getByText("About App").click()

    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText("minimal todo-list app")
    await expect(dialog).toContainText("local cache")

    await dialog.getByRole("button", { name: "Close" }).click()
    await expect(dialog).toBeHidden()

    // Escape and a click on the backdrop close it too
    await openMenu(page)
    await page.getByText("About App").click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()

    await openMenu(page)
    await page.getByText("About App").click()
    await expect(dialog).toBeVisible()
    await page.mouse.click(4, 4)
    await expect(dialog).toBeHidden()
  })

  test("offers About App with an empty list", async ({ page }) => {
    await startEmpty(page)

    await openMenu(page)
    await expect(page.getByText("About App")).toBeVisible()
    await expect(page.getByText("Clear All")).toBeHidden()
  })
})

test.describe("dragging", () => {
  test("keeps every todo at its full size while one is dragged", async ({
    page,
  }) => {
    await startEmpty(page)
    await addTodo(page, "Short one")
    await addTodo(
      page,
      "A much longer todo item that is meant to wrap onto two or three lines",
    )
    await addTodo(page, "Third")

    const wrapped = todoItems(page).nth(1)
    const before = await wrapped.boundingBox()
    const handle = await wrapped.locator(".drag-handle").boundingBox()
    expect(before).not.toBeNull()
    expect(handle).not.toBeNull()
    const startX = (handle?.x ?? 0) + (handle?.width ?? 0) / 2
    const startY = (handle?.y ?? 0) + (handle?.height ?? 0) / 2

    // Hover first so the handle is shown, then drag the row up in steps and
    // read its box while the pointer is still down.
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    const heights: number[] = []
    // Every row's own scaleY, which is what squashes its text: the dragged row
    // and the rows moving aside to make room for it. Read from the inline style,
    // the one dnd-kit sets, rather than the computed matrix, which a transition
    // can still be animating.
    const scales: number[] = []
    const readScales = (): Promise<number[]> =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll(".todo-list li")).map((li) => {
          const match = /scaleY\(([^)]+)\)/.exec(
            (li as HTMLElement).style.transform,
          )
          return match === null ? 1 : Number(match[1])
        }),
      )
    for (let dy = -10; dy >= -90; dy -= 10) {
      await page.mouse.move(startX, startY + dy)
      const box = await wrapped.boundingBox()
      heights.push(Math.round(box?.height ?? 0))
      scales.push(...(await readScales()))
    }
    await page.mouse.up()

    // dnd-kit squashes a shifted row with a scaleY transform; the dragged row
    // must keep the height it had, whatever the rows around it do.
    const beforeHeight = Math.round(before?.height ?? 0)
    expect(beforeHeight).toBeGreaterThan(60)
    expect(heights).toEqual(heights.map(() => beforeHeight))
    expect(scales).toEqual(scales.map(() => 1))
    await expect(todoItems(page)).toHaveCount(3)
  })
})

test.describe("dragging", () => {
  test("keeps the dragged row on top of the rows it passes", async ({
    page,
  }) => {
    await startEmpty(page)
    await addTodo(page, "First")
    await addTodo(page, "Second")
    await addTodo(page, "Third")
    await addTodo(page, "Fourth")

    const first = todoItems(page).first()
    const handle = await first.locator(".drag-handle").boundingBox()
    expect(handle).not.toBeNull()
    const startX = (handle?.x ?? 0) + (handle?.width ?? 0) / 2
    const startY = (handle?.y ?? 0) + (handle?.height ?? 0) / 2

    // Hover so the handle shows, then hold the row across the boundary with the
    // row below it: the two boxes overlap, so one of them is painted on top.
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    for (let dy = 0; dy <= 70; dy += 7) {
      await page.mouse.move(startX, startY + dy)
    }

    // Ask the browser which element is on top at points down the dragged row's
    // own box. Its class is what marks it as the dragged row; a row drawn over
    // it would answer with its own <li> instead.
    const onTop = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll(".todo-list li"))
      const dragged = rows.find((li) => li.className.includes("dragging"))
      if (dragged === undefined) return []
      const box = dragged.getBoundingClientRect()
      const x = box.x + box.width / 2
      const answers: string[] = []
      for (let y = box.y + 2; y < box.y + box.height - 1; y += 6) {
        const el = document.elementFromPoint(x, y)
        const row = el === null ? null : el.closest("li")
        answers.push(row === dragged ? "dragged" : "other")
      }
      return answers
    })
    await page.mouse.up()

    // The dragged row is 46px tall, so the box is sampled several times: every
    // point must be the dragged row, not the neighbour it is covering.
    expect(onTop.length).toBeGreaterThan(3)
    expect(onTop).toEqual(onTop.map(() => "dragged"))
    await expect(todoItems(page)).toHaveCount(4)
  })
})

test.describe("a phone", () => {
  test.use({ viewport: { width: 400, height: 800 }, hasTouch: true })

  test("keeps the todo row a single line tall", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    // The row is fixed at 45px below 480px; the icons must fit inside it
    const box = await todoItems(page).first().boundingBox()
    expect(box?.height).toBe(45)
  })

  test("reorders a todo by holding its drag handle", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Alpha")
    await addTodo(page, "Bravo")
    await addTodo(page, "Charlie")
    await expect(todoItems(page)).toHaveText(["Alpha", "Bravo", "Charlie"])

    // A finger has no hover, so the handle is always shown on a phone. Hold it
    // long enough to pick the row up, then move it down past the row below.
    const handle = await todoItems(page)
      .first()
      .locator(".drag-handle")
      .boundingBox()
    expect(handle).not.toBeNull()
    const x = (handle?.x ?? 0) + (handle?.width ?? 0) / 2
    const y = (handle?.y ?? 0) + (handle?.height ?? 0) / 2

    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    })
    // The touch sensor waits before picking the row up, so a swipe that starts
    // on the row scrolls instead of dragging it.
    await page.waitForTimeout(250)
    for (let dy = 0; dy <= 100; dy += 10) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + dy }],
      })
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    })

    await expect(todoItems(page)).toHaveText(["Bravo", "Charlie", "Alpha"])
  })

  test("stays open while the pointer moves down to an item", async ({
    page,
  }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    await openMenu(page)

    // The card hangs below the wrapper: walk the pointer from the icon down
    // into the card the way a hand would, and the menu must stay open.
    const icon = await page.locator(".kebab-icon").boundingBox()
    const item = await page.locator(".clear-all-item").boundingBox()
    const x: number = (item?.x ?? -1) + (item?.width ?? 0) / 2
    const y: number = (item?.y ?? -1) + (item?.height ?? 0) / 2
    const fromX: number = (icon?.x ?? -1) + (icon?.width ?? 0) / 2
    const fromY: number = (icon?.y ?? -1) + (icon?.height ?? 0) / 2
    for (let i = 1; i <= 20; i++) {
      await page.mouse.move(
        fromX + ((x - fromX) * i) / 20,
        fromY + ((y - fromY) * i) / 20,
      )
    }

    await expect(page.locator(".kebab-popover")).toBeVisible()
  })

  test("keeps the menu on screen", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")
    await openMenu(page)

    const popover = await page.locator(".kebab-popover").boundingBox()
    // Written out so a null box fails the assertion rather than the next line
    const x: number = popover?.x ?? -1
    const width: number = popover?.width ?? Number.POSITIVE_INFINITY
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x + width).toBeLessThanOrEqual(400)
  })

  test("closes the menu when the icon is tapped again", async ({ page }) => {
    await startEmpty(page)
    await addTodo(page, "Buy milk")

    const icon = await page.locator(".kebab-icon").boundingBox()
    // Written out so a null box fails the assertion rather than the next line
    const x: number = (icon?.x ?? -1) + (icon?.width ?? 0) / 2
    const y: number = (icon?.y ?? -1) + (icon?.height ?? 0) / 2
    const tap = async (): Promise<void> => {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      })
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      })
      await cdp.detach()
    }

    // A finger has no hover to leave, so the tap leaves the wrapper hovered:
    // the second tap on the icon has to be what shuts the menu.
    await tap()
    await expect(page.locator(".kebab-popover")).toBeVisible()

    await tap()
    await expect(page.locator(".kebab-popover")).toBeHidden()
  })
})

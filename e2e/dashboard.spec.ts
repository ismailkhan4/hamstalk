import { expect, test, type Page } from "@playwright/test"

import { findLesson, LEVELS } from "@/content/courses/catalogue"
import { lessons } from "@/content/courses/de/lessons/registry"

/** The dashboard's screens, filled from the course in code. Access rules are the database's. */

async function noOverflow(page: Page) {
  const wider = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  )
  expect(wider).toBeLessThanOrEqual(0)
}

test("the dashboard asks signed-out visitors to sign in", async ({ page }) => {
  for (const path of [
    "/dashboard",
    "/dashboard/de",
    "/dashboard/de/a1-u1-l1",
  ]) {
    await page.goto(path)
    await expect(page).toHaveURL(`/signin?next=${encodeURIComponent(path)}`)
  }
})

test("Languages shows what is open and what is written", async ({ page }) => {
  await page.goto("/dev/dashboard")
  const card = (name: string) =>
    page.getByRole("listitem").filter({
      has: page.getByRole("link", { name, exact: true }),
    })
  await expect(card("German")).toContainText("Open to learners")
  await expect(card("German")).toContainText("20 of 40 lessons live")
  await expect(card("German")).toContainText("Hospital wardNo units yet")
  await expect(card("French")).toContainText("Hidden")
  await noOverflow(page)
})

test("the course map lists every level, unit and lesson", async ({ page }) => {
  await page.goto("/dev/dashboard?course=de")
  const units = LEVELS.de!.flatMap((level) => level.units).filter(
    ({ story }) => !story
  )
  await expect(page.locator("main h3")).toHaveCount(units.length)
  const links = page.locator("main section").getByRole("link")
  await expect(links).toHaveCount(units.flatMap((u) => u.lessons).length)
  await expect(links.filter({ hasText: "Not written" })).toHaveCount(20)
  await expect(links.filter({ hasText: "Draft" })).toHaveCount(1)
  await expect(links.first()).toHaveAttribute("href", "/dashboard/de/a1-u1-l1")
  await noOverflow(page)
})

test("every lesson can be read, with all its exercises", async ({ page }) => {
  for (const lesson of lessons) {
    await page.goto(`/dev/dashboard?course=de&lesson=${lesson.id}`)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      // The map's title: a review has its own one inside the lesson.
      findLesson(lesson.id)!.lesson.title
    )
    await expect(
      page.getByRole("region", { name: "Exercises" }).locator("h3")
    ).toHaveCount(lesson.exercises.length)
    await expect(page.locator("main")).not.toContainText("%N")
    await noOverflow(page)
  }
})

test("a lesson nobody has written says so", async ({ page }) => {
  await page.goto("/dev/dashboard?course=de&lesson=a1-u5-l1")
  await expect(page.getByText("Not written yet")).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Try it as a learner" })
  ).toHaveCount(0)
})

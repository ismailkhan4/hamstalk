import { expect, test, type Page } from "@playwright/test"

import { german } from "@/content/courses/de/course"
import { french } from "@/content/courses/fr/course"
import { firstMission } from "@/features/onboarding/plan"
import { DEFAULT_TRACK, trackChoices, trackFor } from "@/content/courses/tracks"

/** Choosing a language and a story, and every screen following that choice. */

const hospital = german.stories.find(({ id }) => id === "hospital")!
const TRACKS = [
  { query: "course=de&story=office", lang: "de", title: "Hallo!" },
  {
    query: "course=de&story=hospital",
    lang: "de",
    title: "First shift on the ward",
  },
  { query: "course=fr&story=office", lang: "fr", title: "First day at work" },
]

async function noOverflow(page: Page) {
  const wider = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  )
  expect(wider).toBeLessThanOrEqual(0)
}

test("the live site offers German in the office and nothing else", () => {
  expect(
    trackChoices(false).map(({ course, story }) => [course.id, story.id])
  ).toEqual([["de", "office"]])
  const asked = { courseId: "fr", storyId: "office" }
  expect(trackFor(asked, false)).toBe(DEFAULT_TRACK)
  expect(trackFor(asked, true).course.id).toBe("fr")
  // A story that belongs to another language, or to none.
  expect(trackFor({ courseId: "fr", storyId: "hospital" }, true)).toBe(
    DEFAULT_TRACK
  )
})

test("no unit is on two maps", () => {
  const ids = trackChoices(true).flatMap(({ levels }) =>
    levels.flatMap(({ units }) => units.map(({ id }) => id))
  )
  expect(new Set(ids).size).toBe(ids.length)
})

test("onboarding offers a language, then the stories of that language", async ({
  page,
}) => {
  await page.goto("/dev/onboarding?step=course")
  await expect(page.getByRole("radio", { name: /German/ })).toBeChecked()
  await expect(page.getByRole("radio", { name: hospital.name })).toBeVisible()
  await page.getByText("French", { exact: true }).click()
  await expect(page.getByRole("radio", { name: /French/ })).toBeChecked()
  await expect(page.getByRole("radio", { name: hospital.name })).toHaveCount(0)
  await expect(
    page.getByRole("radio", { name: french.stories[0]!.name })
  ).toBeChecked()
  await noOverflow(page)
})

for (const { query, lang, title } of TRACKS) {
  test(`Home, the map and Team follow ${query}`, async ({ page }) => {
    const other = lang === "fr" ? "de" : "fr"
    for (const path of ["home", "path", "team"]) {
      await page.goto(`/dev/${path}?${query}&stage=new`)
      await expect(page.locator("main")).toBeVisible()
      await expect(page.locator(`main [lang="${other}"]`)).toHaveCount(0)
      if (lang === "fr")
        await expect(page.locator("main")).not.toContainText("German")
      if (path === "path")
        await expect(page.locator("main")).toContainText(title)
      await noOverflow(page)
    }
  })
}

test("Settings changes the language, and hides the choice when there is one", async ({
  page,
}) => {
  await page.goto("/dev/settings?choices=1")
  const change = page.getByRole("button", { name: "Change language or story" })
  await change.click()
  const dialog = page.getByRole("dialog")
  await dialog.getByText("French", { exact: true }).click()
  await dialog.getByRole("button", { name: "Switch" }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible()

  await page.goto("/dev/settings")
  await expect(page.getByText("Learning preferences")).toBeVisible()
  await expect(change).toHaveCount(0)
})

test("the plan's button opens the first lesson of the chosen track", async ({
  page,
}) => {
  const first = (courseId: string, storyId: string) =>
    firstMission(trackFor({ courseId, storyId }, true), "beginner")?.id
  expect(first("de", "office")).toBe("a1-u1-l1")
  expect(first("de", "hospital")).toBe("a1-h1-l1")
  expect(first("fr", "office")).toBe("fr-a1-u1-l1")
  // Nothing is written above A1 yet, so there is no lesson to promise.
  expect(firstMission(DEFAULT_TRACK, "b1")).toBeNull()

  await page.goto("/dev/onboarding?step=plan")
  await expect(
    page.getByRole("button", { name: "Start my first mission" })
  ).toBeVisible()
  await page.goto("/dev/onboarding?step=plan&start=b1")
  await expect(
    page.getByRole("button", { name: "Go to my Home" })
  ).toBeVisible()
})

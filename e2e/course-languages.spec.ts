import { expect, test } from "@playwright/test"

import { courseOf } from "@/content/courses"
import { german } from "@/content/courses/de/course"
import { french } from "@/content/courses/fr/course"
import { sampleLessons } from "@/content/courses/samples"
import { buildCourseRecords } from "@/features/content/records"
import {
  frenchNumber,
  gradeSpeech,
  speechWords,
} from "@/features/lessons/engine/speech"
import type { SpeakExercise } from "@/features/lessons/schema"

import { expectLessonDone, openLesson, solve } from "./solve"

/** Lessons in another language and in another story, on the same screens as German's office. */

const lessonIn = (id: string) => sampleLessons.find((l) => l.id === id)!
const frenchLesson = lessonIn("fr-a1-u1-l1")

for (const lesson of sampleLessons) {
  const course = courseOf(lesson.id)
  test(`${lesson.id} can be finished in ${course.language}`, async ({
    page,
  }) => {
    await openLesson(page, lesson.id)
    for (const exercise of lesson.exercises) {
      // Nothing on a French screen may be marked as German, or the other way round.
      const other = course.lang === "fr" ? "de" : "fr"
      await expect(page.locator(`main [lang="${other}"]`)).toHaveCount(0)
      await solve(page, exercise)
    }
    await expectLessonDone(page, lesson.kind, course)
  })
}

test("a French lesson shows French words, articles and praise", async ({
  page,
}) => {
  await openLesson(page, frenchLesson.id)
  const team = page.locator('main [lang="fr"]').filter({ hasText: "équipe" })
  // The apostrophe joins the word: l’équipe, not l’ équipe.
  await expect(team.first()).toHaveText(/l’équipe/)
  await solve(page, frenchLesson.exercises[0]!)
  await solve(page, frenchLesson.exercises[1]!)
  // Answers are shuffled on screen, so pick the right one by its text.
  await page.getByRole("radio").filter({ hasText: "Bonjour !" }).click()
  await page.getByRole("button", { name: "Check", exact: true }).click()
  await expect(
    page.getByText(new RegExp(french.phrases.right.join("|")))
  ).toBeVisible()
})

test("a spoken French line is checked as French", async ({ page }) => {
  let sent = ""
  await page.route("**/api/speech", (route) => {
    sent = route.request().postData() ?? ""
    return route.fulfill({
      json: {
        text: "bonjour l'équipe",
        words: [
          { text: "bonjour", logprob: 0 },
          { text: "l'équipe", logprob: 0 },
        ],
      },
    })
  })
  const at = frenchLesson.exercises.findIndex(({ type }) => type === "speak")
  const speak = frenchLesson.exercises[at] as SpeakExercise
  await openLesson(page, frenchLesson.id)
  for (const exercise of frenchLesson.exercises.slice(0, at))
    await solve(page, exercise)
  await page.getByRole("button", { name: "Start speaking" }).click()
  await expect(page.getByText("Listening… tap to stop")).toBeVisible()
  await page.getByRole("button", { name: "Stop recording" }).click()
  await expect(page.getByText(speak.feedback.right)).toBeVisible()
  expect(sent).toMatch(/name="course"\s+fr\s/)
})

test("numbers are heard as words in each language", () => {
  expect(
    [0, 17, 21, 42, 70, 71, 80, 81, 91, 99, 100, 200, 342].map(frenchNumber)
  ).toEqual([
    "zéro",
    "dix-sept",
    "vingt et un",
    "quarante-deux",
    "soixante-dix",
    "soixante et onze",
    "quatre-vingts",
    "quatre-vingt-un",
    "quatre-vingt-onze",
    "quatre-vingt-dix-neuf",
    "cent",
    "deux cents",
    "trois cent quarante-deux",
  ])
  expect(speechWords("Ticket 42", "de")).toEqual(["ticket", "zweiundvierzig"])
  expect(speechWords("0151", "de")).toEqual(["null", "eins", "fuenf", "eins"])
  // A language without number words keeps the digits instead of reading them in German.
  expect(speechWords("42", "it")).toEqual(["42"])

  const grade = (target: string, heard: string, lang: string) =>
    gradeSpeech(
      { target, accept: [] },
      heard.split(" ").map((text) => ({ text, logprob: 0 })),
      lang
    )
  expect(
    grade("Il est 21 heures", "il est vingt-et-un heures", "fr").score
  ).toBe(1)
  expect(grade("Zimmer 12 bitte", "zimmer zwölf bitte", "de").score).toBe(1)
  expect(grade("Bonjour Camille", "au revoir", "fr").verdict).toBe("wrong")
})

test("a lesson can only use its own course's people and articles", () => {
  const levels = [
    {
      code: "A1" as const,
      name: "",
      description: "",
      checkpoint: { title: "", summary: "" },
      units: [
        {
          id: "fr-a1-u1",
          level: "A1" as const,
          number: 1,
          title: "",
          summary: "",
          story: "office",
          lessons: [
            {
              id: frenchLesson.id,
              title: "",
              titleInTarget: true,
              goal: "",
              minutes: 6,
              exercises: 8,
              kind: "lesson" as const,
            },
          ],
        },
      ],
    },
  ]
  expect(buildCourseRecords(french, levels, [frenchLesson]).issues).toEqual([])
  const wrong = buildCourseRecords(german, levels, [frenchLesson]).issues
  expect(wrong.join("\n")).toContain('nobody in the course is "cl"')
  expect(wrong.join("\n")).toContain('"l’" is not one of its articles')
  const noStory = levels.map((level) => ({
    ...level,
    units: level.units.map((unit) => ({ ...unit, story: "hospital" })),
  }))
  expect(
    buildCourseRecords(french, noStory, [frenchLesson]).issues.join("\n")
  ).toContain("no story hospital")
})

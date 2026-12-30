import { expect, test } from "@playwright/test"

import { german } from "../content/courses/de/course"
import { levels } from "../content/courses/de/curriculum"
import { lessons } from "../content/courses/de/lessons/registry"
import { buildCourseRecords, lessonFromRow } from "../features/content/records"
import { choiceMistake } from "../features/lessons/engine/mistakes"
import {
  exerciseByKey,
  exerciseKeyAt,
  type ChoiceExercise,
  type Lesson,
} from "../features/lessons/schema"

/** The course as the dashboard's tables hold it. No browser and no database needed. */

const { records, issues } = buildCourseRecords(german, levels, lessons)

test("every German lesson survives the trip to the database and back", () => {
  expect(issues).toEqual([])
  const written = records.lessons.filter((row) => row.content)
  expect(written).toHaveLength(lessons.length)
  for (const row of written) {
    const back = lessonFromRow({
      lesson_id: row.id,
      version_id: "v",
      content: JSON.parse(JSON.stringify(row.content)),
      exercise_keys: row.exercise_keys,
    })
    if (!back.ok) throw new Error(back.message)
    const { exerciseKeys, ...lesson } = back.lesson
    expect(lesson).toEqual(lessons.find(({ id }) => id === row.id))
    // Today's numbers are today's positions, so mistakes already saved stay right.
    expect(exerciseKeys).toEqual(lesson.exercises.map((_, index) => index))
  }
})

test("a saved mistake stays with its exercise when another is inserted", () => {
  const before = lessons[0]!
  const at = before.exercises.findIndex(({ type }) => type === "choice")
  const exercise = before.exercises[at] as ChoiceExercise
  const after: Lesson = {
    ...before,
    exercises: [before.exercises[1]!, ...before.exercises],
    exerciseKeys: [
      before.exercises.length,
      ...before.exercises.map((_, index) => index),
    ],
  }
  const wrong = exercise.options.findIndex((_, i) => i !== exercise.correct)
  const key = (lesson: Lesson, index: number) =>
    choiceMistake(lesson.id, exerciseKeyAt(lesson, index), exercise, wrong)
      .itemKey
  expect(key(after, at + 1)).toBe(key(before, at))
  expect(exerciseByKey(after, at)).toBe(exercise)
  expect(exerciseByKey(after, 99)).toBeNull()
})

test("a lesson whose exercise numbers don't add up is refused", () => {
  const row = records.lessons.find(({ content }) => content)!
  const read = (exercise_keys: number[]) =>
    lessonFromRow({
      lesson_id: row.id,
      version_id: "v",
      content: row.content,
      exercise_keys,
    }).ok
  expect(read(row.exercise_keys!)).toBe(true)
  expect(read(row.exercise_keys!.slice(1))).toBe(false)
  expect(read(row.exercise_keys!.map(() => 0))).toBe(false)
})

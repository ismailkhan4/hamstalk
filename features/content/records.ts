import { z } from "zod"

import { castOf } from "@/content/courses"
import type { Course } from "@/content/courses/types"
import type { Level } from "@/content/courses/de/curriculum"
import { canonicalJson } from "@/features/lessons/pool/records"
import {
  exerciseKeyAt,
  lessonSchema,
  type Lesson,
} from "@/features/lessons/schema"

/**
 * How a course written in code maps to the tables in supabase/migrations/course_content.sql, and
 * back. Pure, so the import script, the lesson loader and the checks share one definition.
 */

export type CourseRecords = {
  course: { id: string; position: number; status: string; settings: unknown }
  levels: { code: string; position: number; details: unknown }[]
  units: {
    id: string
    level_code: string
    position: number
    details: unknown
  }[]
  lessons: {
    id: string
    unit_id: string
    position: number
    details: unknown
    /** Null while the lesson is planned but not written. */
    content: unknown
    exercise_keys: number[] | null
  }[]
}

/** A course's settings, without the id that has its own column. */
export function settingsOf(course: Course) {
  return Object.fromEntries(
    Object.entries(course).filter(([key]) => key !== "id")
  )
}

/** Speakers and articles a lesson uses that its course doesn't have. */
function castIssues(course: Course, lesson: Lesson) {
  const people = new Set(["me", ...castOf(course).map(({ id }) => id)])
  const articles = new Set(course.articles.map(({ text }) => text))
  const issues = new Set<string>()
  JSON.stringify(lesson, (key, value: unknown) => {
    if (typeof value === "string") {
      if ((key === "person" || key === "speaker") && !people.has(value))
        issues.add(`${lesson.id}: nobody in the course is "${value}"`)
      if (key === "article" && !articles.has(value))
        issues.add(`${lesson.id}: "${value}" is not one of its articles`)
    }
    return value
  })
  return [...issues]
}

export function buildCourseRecords(
  course: Course,
  levels: readonly Level[],
  lessons: readonly Lesson[]
): { records: CourseRecords; issues: string[] } {
  const issues: string[] = []
  const written = new Map<string, Lesson>()
  for (const lesson of lessons) {
    if (written.has(lesson.id)) issues.push(`${lesson.id}: registered twice`)
    written.set(lesson.id, lesson)
    const parsed = lessonSchema.safeParse(lesson)
    if (!parsed.success)
      issues.push(
        ...parsed.error.issues.map(
          (issue) => `${lesson.id}: ${issue.path.join(".")}: ${issue.message}`
        )
      )
    else if (castIssues(course, lesson).length > 0)
      issues.push(...castIssues(course, lesson))
    else if (canonicalJson(parsed.data) !== canonicalJson(lesson))
      issues.push(`${lesson.id}: it has unknown or missing fields`)
  }

  const records: CourseRecords = {
    course: {
      id: course.id,
      position: 0,
      status: "open",
      settings: settingsOf(course),
    },
    levels: [],
    units: [],
    lessons: [],
  }
  const onMap = new Set<string>()
  levels.forEach(({ code, units, ...details }, position) => {
    records.levels.push({ code, position, details })
    units.forEach(
      ({ id: unitId, level, lessons: unitLessons, ...unitDetails }, at) => {
        if (
          unitDetails.story &&
          !course.stories.some(({ id }) => id === unitDetails.story)
        )
          issues.push(`${unitId}: the course has no story ${unitDetails.story}`)
        if (level !== code)
          issues.push(`${unitId}: is in ${code}, says ${level}`)
        records.units.push({
          id: unitId,
          level_code: code,
          position: at,
          details: unitDetails,
        })
        unitLessons.forEach(({ id, ...lessonDetails }, place) => {
          if (onMap.has(id)) issues.push(`${id}: on the course map twice`)
          onMap.add(id)
          const lesson = written.get(id)
          const { exerciseKeys: _keys, ...content } = lesson ?? {}
          records.lessons.push({
            id,
            unit_id: unitId,
            position: place,
            details: lessonDetails,
            content: lesson ? content : null,
            exercise_keys: lesson
              ? lesson.exercises.map((_, index) => exerciseKeyAt(lesson, index))
              : null,
          })
        })
      }
    )
  })
  for (const id of written.keys())
    if (!onMap.has(id)) issues.push(`${id}: not on the course map`)
  return { records, issues }
}

export const liveLessonSchema = z.object({
  lesson_id: z.string(),
  version_id: z.string(),
  content: z.record(z.string(), z.unknown()),
  exercise_keys: z.array(z.number().int().min(0)),
})

/** The lesson a live_lessons row holds, or why it can't be used. */
export function lessonFromRow(
  row: unknown
): { ok: true; lesson: Lesson } | { ok: false; message: string } {
  const parsed = liveLessonSchema.safeParse(row)
  if (!parsed.success)
    return { ok: false, message: "The stored lesson has an unexpected shape." }
  const { lesson_id: id, content, exercise_keys: exerciseKeys } = parsed.data
  const lesson = lessonSchema.safeParse({ ...content, exerciseKeys })
  if (!lesson.success)
    return {
      ok: false,
      message: `${id} is not a valid lesson: ${lesson.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ")}`,
    }
  if (lesson.data.id !== id)
    return { ok: false, message: `${id} holds another lesson's content.` }
  return { ok: true, lesson: lesson.data }
}

/** One line for every difference between the course in code and the course in the database. */
export function courseDifferences(
  expected: CourseRecords,
  stored: CourseRecords
): string[] {
  const differences: string[] = []
  const compare = (what: string, a: unknown, b: unknown) => {
    if (canonicalJson(a) !== canonicalJson(b))
      differences.push(`${what} differs`)
  }
  compare("course settings", expected.course, stored.course)
  const lists = [
    ["level", expected.levels, stored.levels, "code"],
    ["unit", expected.units, stored.units, "id"],
    ["lesson", expected.lessons, stored.lessons, "id"],
  ] as const
  for (const [what, wanted, found, key] of lists) {
    const keyOf = (row: object) => String((row as Record<string, unknown>)[key])
    const byKey = new Map(found.map((row) => [keyOf(row), row]))
    for (const row of wanted) {
      const match = byKey.get(keyOf(row))
      if (!match) differences.push(`${what} ${keyOf(row)} is missing`)
      else compare(`${what} ${keyOf(row)}`, row, match)
      byKey.delete(keyOf(row))
    }
    for (const extra of byKey.keys())
      differences.push(`${what} ${extra} is only in the database`)
  }
  return differences
}

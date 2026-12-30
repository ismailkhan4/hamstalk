import { z } from "zod"

/** The course as the dashboard shows it, built from the tables in course_content.sql. Pure. */

const settingsSchema = z.object({
  language: z.string(),
  endonym: z.string(),
  lang: z.string(),
  stories: z.array(z.object({ id: z.string(), name: z.string() })).min(1),
})

const rowsSchema = z.object({
  courses: z.array(
    z.object({
      id: z.string(),
      position: z.number(),
      status: z.enum(["hidden", "open"]),
      settings: settingsSchema,
    })
  ),
  levels: z.array(
    z.object({
      course_id: z.string(),
      code: z.string(),
      position: z.number(),
      details: z.object({ name: z.string(), description: z.string() }),
    })
  ),
  units: z.array(
    z.object({
      id: z.string(),
      course_id: z.string(),
      level_code: z.string(),
      position: z.number(),
      details: z.object({
        number: z.number(),
        title: z.string(),
        summary: z.string(),
        story: z.string().optional(),
      }),
    })
  ),
  lessons: z.array(
    z.object({
      id: z.string(),
      unit_id: z.string(),
      position: z.number(),
      live_version_id: z.string().nullable(),
      details: z.object({
        title: z.string(),
        titleInTarget: z.boolean(),
        goal: z.string(),
        minutes: z.number(),
        kind: z.enum(["lesson", "review"]),
      }),
    })
  ),
  /** Versions that aren't released: work in progress. */
  drafts: z.array(z.object({ lesson_id: z.string() })),
})

export type CourseRows = z.input<typeof rowsSchema>

export type DashboardLesson = {
  id: string
  title: string
  titleInTarget: boolean
  goal: string
  minutes: number
  kind: "lesson" | "review"
  live: boolean
  /** Someone is working on a version that isn't live. */
  draft: boolean
}

export type DashboardUnit = {
  id: string
  number: number
  title: string
  summary: string
  storyId: string
  lessons: DashboardLesson[]
}

export type DashboardLevel = {
  code: string
  name: string
  description: string
  units: DashboardUnit[]
}

export type DashboardCourse = {
  id: string
  language: string
  endonym: string
  lang: string
  open: boolean
  stories: { id: string; name: string }[]
  levels: DashboardLevel[]
}

const byPosition = (a: { position: number }, b: { position: number }) =>
  a.position - b.position

/** Every course, with its map in order. Throws when a row isn't what the app writes. */
export function coursesFrom(input: CourseRows): DashboardCourse[] {
  const rows = rowsSchema.parse(input)
  const drafts = new Set(rows.drafts.map((row) => row.lesson_id))
  const lessonsOf = Map.groupBy(rows.lessons, (row) => row.unit_id)

  return rows.courses.toSorted(byPosition).map(({ id, status, settings }) => ({
    id,
    language: settings.language,
    endonym: settings.endonym,
    lang: settings.lang,
    open: status === "open",
    stories: settings.stories.map((story) => ({
      id: story.id,
      name: story.name,
    })),
    levels: rows.levels
      .filter((level) => level.course_id === id)
      .toSorted(byPosition)
      .map(({ code, details }) => ({
        code,
        name: details.name,
        description: details.description,
        units: rows.units
          .filter((unit) => unit.course_id === id && unit.level_code === code)
          .toSorted(byPosition)
          .map((unit) => ({
            id: unit.id,
            number: unit.details.number,
            title: unit.details.title,
            summary: unit.details.summary,
            // A unit without a story belongs to the course's first one.
            storyId: unit.details.story ?? settings.stories[0]!.id,
            lessons: (lessonsOf.get(unit.id) ?? [])
              .toSorted(byPosition)
              .map((lesson) => ({
                id: lesson.id,
                ...lesson.details,
                live: lesson.live_version_id !== null,
                draft: drafts.has(lesson.id),
              })),
          })),
      })),
  }))
}

export type Tally = { units: number; lessons: number; live: number }

/** How much of these units exists: units, lessons on the map, and lessons learners can take. */
export function tally(units: readonly DashboardUnit[]): Tally {
  const lessons = units.flatMap((unit) => unit.lessons)
  return {
    units: units.length,
    lessons: lessons.length,
    live: lessons.filter((lesson) => lesson.live).length,
  }
}

export const unitsOf = (course: DashboardCourse) =>
  course.levels.flatMap((level) => level.units)

export function findDashboardLesson(course: DashboardCourse, lessonId: string) {
  for (const level of course.levels)
    for (const unit of level.units) {
      const lesson = unit.lessons.find(({ id }) => id === lessonId)
      if (lesson) return { level, unit, lesson }
    }
  return null
}

export type LessonVersion = {
  id: string
  number: number
  status: "draft" | "review" | "released"
  /** When it was released, or made if it wasn't. */
  date: string
  live: boolean
}

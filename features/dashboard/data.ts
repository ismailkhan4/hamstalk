import "server-only"

import { cache } from "react"

import { lessonFromRow } from "@/features/content/records"
import { createClient } from "@/lib/supabase/server"

import { coursesFrom, type CourseRows, type LessonVersion } from "./model"

const PAGE = 1000

type Page = PromiseLike<{
  data: unknown[] | null
  error: { code?: string } | null
}>

/** All rows of a query. The API returns at most 1000 at a time, and says nothing when it stops. */
async function allRows(read: (from: number, to: number) => Page) {
  const rows: unknown[] = []
  for (;;) {
    const { data, error } = await read(rows.length, rows.length + PAGE - 1)
    if (error)
      throw new Error(`Could not read the courses (${error.code ?? "unknown"})`)
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE) return rows
  }
}

/** Every course with its map. Call requireMember first; without it this returns what learners see. */
export const loadCourses = cache(async () => {
  const supabase = await createClient()
  const [courses, levels, units, lessons, drafts] = await Promise.all([
    allRows((from, to) =>
      supabase
        .from("courses")
        .select("id, position, status, settings")
        .order("id")
        .range(from, to)
    ),
    allRows((from, to) =>
      supabase
        .from("course_levels")
        .select("course_id, code, position, details")
        .order("course_id")
        .order("code")
        .range(from, to)
    ),
    allRows((from, to) =>
      supabase
        .from("course_units")
        .select("id, course_id, level_code, position, details")
        .order("id")
        .range(from, to)
    ),
    allRows((from, to) =>
      supabase
        .from("course_lessons")
        .select("id, unit_id, position, live_version_id, details")
        .order("id")
        .range(from, to)
    ),
    allRows((from, to) =>
      supabase
        .from("lesson_versions")
        .select("lesson_id")
        .neq("status", "released")
        .order("id")
        .range(from, to)
    ),
  ])
  // coursesFrom checks every row.
  return coursesFrom({ courses, levels, units, lessons, drafts } as CourseRows)
})

/** A lesson's versions, newest first, and the content to show: the live one, or else the newest. */
export async function loadLessonContent(lessonId: string) {
  const supabase = await createClient()
  const [versions, lesson] = await Promise.all([
    supabase
      .from("lesson_versions")
      .select("id, number, status, created_at, released_at")
      .eq("lesson_id", lessonId)
      .order("number", { ascending: false })
      .limit(50),
    supabase
      .from("course_lessons")
      .select("live_version_id")
      .eq("id", lessonId)
      .maybeSingle(),
  ])
  const failed = versions.error ?? lesson.error
  if (failed) throw new Error(`Could not read the lesson (${failed.code})`)

  const liveId = lesson.data?.live_version_id ?? null
  const history: LessonVersion[] = (versions.data ?? []).map((row) => ({
    id: row.id,
    number: row.number,
    status: row.status,
    date: row.released_at ?? row.created_at,
    live: row.id === liveId,
  }))
  const shownId = liveId ?? history[0]?.id
  if (!shownId) return { history, content: null }

  const { data, error } = await supabase
    .from("lesson_versions")
    .select("lesson_id, version_id:id, content, exercise_keys")
    .eq("id", shownId)
    .single()
  if (error) throw new Error(`Could not read the lesson (${error.code})`)
  return { history, content: lessonFromRow(data) }
}

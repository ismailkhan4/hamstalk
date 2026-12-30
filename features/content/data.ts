import "server-only"

import type { Lesson } from "@/features/lessons/schema"
import { isMissingTable } from "@/features/onboarding/data"
import type { createClient } from "@/lib/supabase/server"

import { lessonFromRow } from "./records"

type Supabase = Awaited<ReturnType<typeof createClient>>

export type LiveLesson =
  | { ok: true; lesson: Lesson }
  | {
      ok: false
      reason: "not-found" | "not-set-up" | "database" | "invalid-content"
      message: string
    }

/** The lesson version learners get, complete: titles, words and exercises all from the database. */
export async function loadLiveLesson(
  supabase: Supabase,
  lessonId: string
): Promise<LiveLesson> {
  const { data, error } = await supabase
    .from("live_lessons")
    .select("lesson_id, version_id, content, exercise_keys")
    .eq("lesson_id", lessonId)
    .maybeSingle()
  if (error)
    return isMissingTable(error)
      ? {
          ok: false,
          reason: "not-set-up",
          message: "Apply supabase/migrations/course_content.sql.",
        }
      : {
          ok: false,
          reason: "database",
          message: `Could not load the lesson (${error.code ?? "unknown"})`,
        }
  if (!data)
    return {
      ok: false,
      reason: "not-found",
      message: `${lessonId} has no live version.`,
    }
  const lesson = lessonFromRow(data)
  return lesson.ok
    ? lesson
    : { ok: false, reason: "invalid-content", message: lesson.message }
}

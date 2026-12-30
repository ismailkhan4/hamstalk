import "server-only"

import * as Sentry from "@sentry/nextjs"

import { getLesson } from "@/content/courses/de/lessons/registry"
import type { createClient } from "@/lib/supabase/server"

import { loadLiveLesson } from "@/features/content/data"

import { loadPoolLesson } from "./pool/data"
import type { Lesson } from "./schema"

type Supabase = Awaited<ReturnType<typeof createClient>>

export type LessonSource = "content" | "pool" | "registry"

/**
 * Where lessons are read from. `pool` (the default) reads published exercises from
 * public.exercises_pool and falls back to content/courses/de/lessons whenever the pool can't serve the lesson;
 * `registry` skips the database entirely, which is the rollback (see docs/exercise-pool.md).
 * `content` reads whole lessons from the tables the dashboard manages (see docs/course-content.md),
 * with the lesson in code as the fallback. It is off until the owner turns it on.
 */
export function lessonSource(): LessonSource {
  const source = process.env.LESSON_SOURCE
  return source === "registry" || source === "content" ? source : "pool"
}

/** A lesson ready to run, and where its exercises actually came from. */
export type RunnableLesson = { lesson: Lesson; source: LessonSource }

/**
 * The lesson a learner runs, and the one its server actions grade against, so the two always agree.
 * From the pool, only the exercises come from the database and the rest from the typed lesson; from
 * `content`, everything does. Null when the lesson isn't built.
 */
export async function loadRunnableLesson(
  supabase: Supabase,
  lessonId: string
): Promise<RunnableLesson | null> {
  const lesson = getLesson(lessonId)
  const source = lessonSource()

  if (source === "content") {
    const live = await loadLiveLesson(supabase, lessonId)
    if (live.ok) return { lesson: live.lesson, source: "content" }
    if (live.reason !== "not-found")
      Sentry.captureMessage(`Lesson content fallback: ${live.message}`, {
        level: "warning",
        tags: { lessonId, reason: live.reason },
      })
    return lesson && { lesson, source: "registry" }
  }

  if (!lesson) return null
  if (source === "registry") return { lesson, source: "registry" }

  const pooled = await loadPoolLesson(supabase, lesson)
  if (pooled.ok) return { lesson: pooled.data, source: "pool" }

  // "not-found" means the lesson hasn't been imported yet, which is expected while content is being
  // written; anything else means the pool is broken and someone should look.
  if (pooled.reason !== "not-found")
    Sentry.captureMessage(`Lesson pool fallback: ${pooled.message}`, {
      level: "warning",
      tags: { lessonId, reason: pooled.reason },
    })
  return { lesson, source: "registry" }
}

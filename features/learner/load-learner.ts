import "server-only"

import { redirect } from "next/navigation"

import { courseOf } from "@/content/courses"
import type { Track } from "@/content/courses/tracks"
import {
  DatabaseNotReadyError,
  loadPreferences,
} from "@/features/onboarding/data"
import type { Preferences } from "@/features/onboarding/options"
import { loadLessonProgress } from "@/features/path/data"
import { loadNotebookCounts, type NotebookCounts } from "@/features/review/data"
import type { LessonProgress } from "@/features/path/model"
import { requireUser, type SessionUser } from "@/lib/auth/session"
import { firstName } from "@/lib/auth/user-name"
import { createClient } from "@/lib/supabase/server"

import { learnerTrack } from "./track"

export type Learner = {
  user: SessionUser
  name: string
  firstName: string
  preferences: Preferences
  /** The course and story they follow. */
  track: Track
  /** Lessons of that course only. */
  progress: LessonProgress[]
  counts: NotebookCounts
}

/**
 * Everything a signed-in learner page needs. Sends learners who haven't finished onboarding back to
 * their step, and reports a missing database instead of failing.
 */
export async function loadLearner(
  path: string
): Promise<Learner | "database-not-ready"> {
  const user = await requireUser(path)
  const supabase = await createClient()
  let preferences: Preferences
  let progress: LessonProgress[]
  let counts: NotebookCounts
  let track: Track
  try {
    const everyLesson = loadLessonProgress(supabase)
    // Awaited below; this only stops an early failure from being reported twice.
    everyLesson.catch(() => {})
    preferences = await loadPreferences(supabase, user.id)
    track = learnerTrack(preferences)
    const { id } = track.course
    ;[progress, counts] = await Promise.all([
      everyLesson.then((all) =>
        all.filter((entry) => courseOf(entry.lessonId).id === id)
      ),
      loadNotebookCounts(supabase, id),
    ])
  } catch (error) {
    if (error instanceof DatabaseNotReadyError) return "database-not-ready"
    throw error
  }
  if (!preferences.onboardedAt) redirect(`/onboarding/${preferences.step}`)

  const first = firstName(user)
  return {
    user,
    name: user.fullName || first,
    firstName: first,
    preferences,
    track,
    progress,
    counts,
  }
}

import "server-only"

import { cache } from "react"

import {
  DEFAULT_TRACK,
  trackChoices,
  trackFor,
  type Track,
  type TrackIds,
} from "@/content/courses/tracks"
import { loadPreferences } from "@/features/onboarding/data"
import type { Preferences } from "@/features/onboarding/options"
import { createClient } from "@/lib/supabase/server"

/**
 * Whether courses that still have to be checked by a fluent speaker can be chosen: while
 * developing, and on test copies that ask for it. Never on the live site.
 */
const samplesAllowed =
  process.env.NODE_ENV === "development" ||
  process.env.HAMSTALK_SAMPLE_COURSES === "1"

export function learnerTrack(preferences: Preferences): Track {
  return trackFor(preferences, samplesAllowed)
}

/** What the learner can choose from, as ids; the browser has the rest. */
export function choosableTracks(): TrackIds[] {
  return trackChoices(samplesAllowed).map(({ course, story }) => ({
    courseId: course.id,
    storyId: story.id,
  }))
}

export function canChoose(ids: TrackIds) {
  return choosableTracks().some(
    ({ courseId, storyId }) =>
      courseId === ids.courseId && storyId === ids.storyId
  )
}

/**
 * The signed-in learner's track, for the layouts around every page. Pages load the learner
 * themselves and report what goes wrong; here any problem just means the default course.
 */
export const currentTrack = cache(async (): Promise<Track> => {
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data?.claims?.sub) return DEFAULT_TRACK
    return learnerTrack(await loadPreferences(supabase, data.claims.sub))
  } catch {
    return DEFAULT_TRACK
  }
})

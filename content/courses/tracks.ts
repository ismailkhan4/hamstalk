import { LEVELS } from "./catalogue"
import { COURSES, DEFAULT_COURSE, mainStory } from "./index"
import type { CefrLevel, Level } from "./map"
import type { Course, Story } from "./types"

/** What one learner follows: a course, one of its stories, and the map of that story's units. */
export type Track = {
  course: Course
  story: Story
  levels: readonly Level[]
}

export type TrackIds = { courseId: string; storyId: string }

/**
 * The stories learners can choose, by course. The others are samples: only development and test
 * copies offer them, until a fluent speaker (for the ward, a nurse) has checked their lessons.
 */
const OPEN_STORIES: Readonly<Record<string, readonly string[]>> = {
  de: ["office"],
}

function build(course: Course, story: Story): Track {
  const levels = (LEVELS[course.id] ?? [])
    .map((level) => ({
      ...level,
      units: level.units.filter(
        (unit) => (unit.story ?? mainStory(course).id) === story.id
      ),
    }))
    .filter((level) => level.units.length > 0)
  return { course, story, levels }
}

const tracks = Object.values(COURSES).flatMap((course) =>
  course.stories.map((story) => build(course, story))
)

function find({ courseId, storyId }: TrackIds) {
  return tracks.find(
    ({ course, story }) => course.id === courseId && story.id === storyId
  )
}

export const DEFAULT_TRACK: Track = find({
  courseId: DEFAULT_COURSE.id,
  storyId: mainStory(DEFAULT_COURSE).id,
})!

/** The tracks a learner may choose. `samples` adds the ones still being checked. */
export function trackChoices(samples: boolean): readonly Track[] {
  return tracks.filter(
    ({ course, story }) =>
      samples || OPEN_STORIES[course.id]?.includes(story.id)
  )
}

/** The learner's track, or the default when their choice isn't offered (any more). */
export function trackFor(ids: TrackIds, samples: boolean): Track {
  const track = find(ids)
  return track && trackChoices(samples).includes(track) ? track : DEFAULT_TRACK
}

/** A level of the track; null when its story doesn't reach that far. */
export function levelOf(track: Track, code: CefrLevel) {
  return track.levels.find((level) => level.code === code) ?? null
}

/** Whether a unit is on the learner's own map. */
export function hasUnit(track: Track, unitId: string) {
  return track.levels.some((level) =>
    level.units.some((unit) => unit.id === unitId)
  )
}

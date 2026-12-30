import { isLessonAvailable } from "@/content/courses/catalogue"
import { missions, type Mission } from "@/content/courses/de/missions"
import { DEFAULT_TRACK, type Track } from "@/content/courses/tracks"
import { a1Units, homeLevel, startUnitNumber } from "@/features/path/model"

import type { StartLevel } from "./options"

export type PlannedMission = Mission & {
  status: "available" | "planned" | "preview"
}

/** Whether the learner's level is on the map but has no lessons yet. */
export function isPreviewLevel(track: Track, level: StartLevel) {
  return homeLevel(track, level) !== "A1"
}

const isDefault = (track: Track) =>
  track.course.id === DEFAULT_TRACK.course.id &&
  track.story.id === DEFAULT_TRACK.story.id

/** The first five lessons of the unit the learner starts at, as the course map has them. */
function fromMap(track: Track, level: StartLevel): Mission[] {
  const start = startUnitNumber(track, level)
  const unit = a1Units(track).find(({ number }) => number === start)
  return (unit?.lessons ?? []).slice(0, 5).map((lesson, index) => ({
    id: lesson.id,
    place: `Unit ${start} · ${lesson.kind === "review" ? "Review" : `Lesson ${index + 1}`}`,
    title: lesson.title,
    titleInTarget: lesson.titleInTarget,
    native: lesson.goal,
  }))
}

/** The plan's first five missions, with their real availability. */
export function missionsFor(
  track: Track,
  level: StartLevel,
  firstName: string
): PlannedMission[] {
  const list = isDefault(track) ? missions[level] : fromMap(track, level)
  return list.map((mission) => ({
    ...mission,
    target: mission.target?.replaceAll("%N", firstName),
    status: isPreviewLevel(track, level)
      ? "preview"
      : mission.id && isLessonAvailable(mission.id)
        ? "available"
        : "planned",
  }))
}

/** The lesson the plan's button opens; null while the learner's level has no lessons yet. */
export function firstMission(track: Track, level: StartLevel) {
  if (isPreviewLevel(track, level)) return null
  const start = startUnitNumber(track, level)
  const lesson = a1Units(track).find(({ number }) => number === start)
    ?.lessons[0]
  return lesson && isLessonAvailable(lesson.id) ? lesson : null
}

/** What to expect at a starting level, shown when the learner picks it. */
export function levelNote(track: Track, level: StartLevel) {
  if (level === "beginner")
    return "Great place to start. Your first lesson begins with greetings."
  if (startUnitNumber(track, level) === 3)
    return "You’ll start at Unit 3 with names, jobs and countries. Units 1 and 2 stay open for a quick review."
  if (!isPreviewLevel(track, level))
    return `${track.course.language} starts at A1 Unit 1 for now. Higher levels are planned.`
  if (level === "a2")
    return "A2 starts with talking about yesterday and team messages. Its lessons are planned; you can preview the path."
  if (level === "b1")
    return "B1 starts with explaining problems and giving reasons. Its lessons are planned; you can preview the path."
  return "B2 is about meetings, decisions and nuance. Its lessons are planned; you can preview the path."
}

export function missionsNote(
  track: Track,
  level: StartLevel,
  planned: PlannedMission[]
) {
  const available = planned.filter(
    (mission) => mission.status === "available"
  ).length
  if (!isDefault(track))
    return `The first stops on your learning path. ${available} of ${planned.length} are open now; the rest follow.`
  if (level === "beginner") {
    return available === planned.length
      ? "The four lessons of Unit 1, then its review. Same order as on your learning path."
      : `The four lessons of Unit 1, then its review. Same order as on your learning path. ${available === 0 ? "They’re being built now and will open here as soon as each one is ready." : `${available} of ${planned.length} are open now; the rest follow.`}`
  }
  if (level === "a1") {
    return "You start at Unit 3. Units 1 and 2 stay open for review. Unit 3 lessons are planned and will open here as soon as they’re ready; Unit 1 is the first to arrive."
  }
  const code = level === "b2" ? "B2" : level.toUpperCase()
  return `${code} is a preview: these are the first units on its path, planned but not built yet. You can start with Unit 1 any time.`
}

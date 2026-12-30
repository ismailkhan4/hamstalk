import { levels as germanLevels } from "./de/curriculum"
import { hospitalUnits } from "./de/hospital"
import { lessons as germanLessons } from "./de/lessons/registry"
import { levels as frenchLevels } from "./fr/curriculum"
import type { Level } from "./map"
import { sampleLessons } from "./samples"

/**
 * Every course's map and lessons in one place. Lesson and unit ids are unique across courses, so
 * looking one up never needs to know the course; use ./tracks.ts for what one learner sees.
 */
export const LEVELS: Readonly<Record<string, readonly Level[]>> = {
  de: germanLevels.map((level) =>
    level.code === "A1"
      ? { ...level, units: [...level.units, ...hospitalUnits] }
      : level
  ),
  fr: frenchLevels,
}

const lessons = new Map(
  [...germanLessons, ...sampleLessons].map((lesson) => [lesson.id, lesson])
)
const levels = Object.values(LEVELS).flat()

export function getLesson(lessonId: string) {
  return lessons.get(lessonId) ?? null
}

/** Whether a lesson on the map has been written. */
export function isLessonAvailable(lessonId: string) {
  return lessons.has(lessonId)
}

export function getUnit(unitId: string) {
  for (const level of levels) {
    const unit = level.units.find((candidate) => candidate.id === unitId)
    if (unit) return unit
  }
  return null
}

export function findLesson(lessonId: string) {
  for (const level of levels) {
    for (const unit of level.units) {
      const index = unit.lessons.findIndex((lesson) => lesson.id === lessonId)
      const lesson = unit.lessons[index]
      if (lesson) return { level, unit, lesson, index }
    }
  }
  return null
}

import { german } from "./de/course"
import { french } from "./fr/course"
import type { Character, Course } from "./types"

export type { Course }

/** Every course, by id. French is a sample: it has one lesson and no learner can choose it yet. */
export const COURSES: Readonly<Record<string, Course>> = {
  de: german,
  fr: french,
}

/**
 * The course the app teaches. There is one for now; when there are more, this becomes the
 * learner's choice, stored with their preferences.
 */
export const ACTIVE_COURSE: Course = german

/** The `lang` attribute for target-language text in the active course. */
export const TARGET_LANG = ACTIVE_COURSE.lang

/**
 * The course a lesson or unit belongs to. Course ids are two letters and lesson ids start with a
 * level (`a1-…`), so a prefix like `it-` can never be mistaken for part of a German id.
 */
export function courseOf(id: string): Course {
  const prefix = /^([a-z]{2})-/.exec(id)?.[1]
  return (prefix && COURSES[prefix]) || german
}

/** Everyone in a course, whatever their story. */
export function castOf(course: Course): readonly Character[] {
  return course.stories.flatMap((story) => story.cast)
}

/** The setting a course starts with. */
export function mainStory(course: Course) {
  return course.stories[0]
}

const QUOTES: Record<string, readonly [string, string]> = {
  de: ["„", "“"],
  fr: ["« ", " »"],
}

/** Text in the quotation marks its language uses. */
export function quoted(course: Pick<Course, "lang">, text: string) {
  const [open, close] = QUOTES[course.lang] ?? ["“", "”"]
  return `${open}${text}${close}`
}

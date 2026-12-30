import type { Article } from "@/components/learning/article-word"
import type { Person } from "@/components/learning/avatar"

/** The shape of a course map: levels, units and what the map shows of each lesson. */
export type CefrLevel = "A1" | "A2" | "B1" | "B2"
export type Skill =
  "Listening" | "Speaking" | "Reading" | "Writing" | "Vocabulary"

export type LessonMeta = {
  id: string
  title: string
  titleInTarget: boolean
  /** One line in English: what the learner will be able to do. */
  goal: string
  minutes: number
  exercises: number
  kind: "lesson" | "review"
  /** Home's mission card, for lessons that have one designed. */
  mission?: {
    description: string
    quote: { person: Person; initials: string; target: string; native: string }
  }
}

export type Word = { article?: Article; word: string }

export type Unit = {
  id: string
  level: CefrLevel
  number: number
  title: string
  /** The story its lessons are set in; left out, the course's first story. */
  story?: string
  summary: string
  description?: string
  canDo?: string[]
  words?: Word[]
  /** `%N` is replaced with the learner's first name. */
  grammar?: string
  skills?: Skill[]
  lessons: LessonMeta[]
  milestone?: {
    summary: string
    canDo: string[]
    standup: { target: string; native: string }
  }
}

export type Level = {
  code: CefrLevel
  name: string
  description: string
  units: Unit[]
  checkpoint: { title: string; summary: string }
}

/** Lessons that are on the map but not written yet. */
export const lessonsPlanned = (
  unitId: string,
  titles: [string, boolean][],
  /** The first one's number, when earlier lessons are written. */
  from = 1
): LessonMeta[] => [
  ...titles.map(([title, titleInTarget], i) => ({
    id: `${unitId}-l${from + i}`,
    title,
    titleInTarget,
    goal: "",
    minutes: 7,
    exercises: 8,
    kind: "lesson" as const,
  })),
  {
    id: `${unitId}-review`,
    title: "Unit review",
    titleInTarget: false,
    goal: "",
    minutes: 8,
    exercises: 8,
    kind: "review",
  },
]

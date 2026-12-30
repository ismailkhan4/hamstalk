import { z } from "zod"

/** A character of one of the course's stories, or "me" for the learner. Checked against the course on import. */
const person = z.string().regex(/^[a-z]{2,16}$/)
/** One of the course's articles, checked the same way. */
const article = z.string().min(1).max(8)

const voice = z.object({
  person,
  initials: z.string().min(1),
  label: z.string().min(1),
})

const optionIndex = z.number().int().min(0)

const feedback = z
  .object({
    right: z.string().min(1),
    alternative: z.record(z.string(), z.string()).default({}),
    wrong: z.record(z.string(), z.string()).default({}),
  })
  .strict()

function checkOptions(
  value: {
    options: unknown[]
    correct: number
    alternatives: number[]
    feedback: z.infer<typeof feedback>
  },
  ctx: z.RefinementCtx
) {
  const count = value.options.length
  const accepted = new Set([value.correct, ...value.alternatives])
  if (
    value.correct >= count ||
    value.alternatives.some((index) => index >= count)
  ) {
    ctx.addIssue({
      code: "custom",
      message: "An accepted option index is out of range.",
    })
  }
  for (let index = 0; index < count; index++) {
    if (accepted.has(index)) continue
    if (!value.feedback.wrong[String(index)]) {
      ctx.addIssue({
        code: "custom",
        message: `Option ${index} needs feedback that explains why it is wrong.`,
      })
    }
  }
  for (const index of value.alternatives) {
    if (!value.feedback.alternative[String(index)]) {
      ctx.addIssue({
        code: "custom",
        message: `Accepted alternative ${index} needs its own note.`,
      })
    }
  }
}

const discoverLine = z.object({
  speaker: voice,
  target: z.string().min(1),
  native: z.string().min(1),
  note: z.string().optional(),
  saveKey: z.string().optional(),
  topic: z.string().optional(),
  example: z.object({ target: z.string(), native: z.string() }).optional(),
  article: article.optional(),
})

export const discoverExercise = z.object({
  type: z.literal("discover"),
  kind: z.string(),
  title: z.string(),
  sub: z.string(),
  lines: z.array(discoverLine).min(1),
})

export const tipExercise = z.object({
  type: z.literal("tip"),
  kind: z.string(),
  title: z.string(),
  sub: z.string(),
  columns: z.array(z.string()).min(2),
  rows: z.array(z.array(z.string())).min(1),
  examples: z.array(z.object({ target: z.string(), native: z.string() })),
  note: z.string(),
})

export const choiceExercise = z
  .object({
    type: z.literal("choice"),
    variant: z.enum(["multiple-choice", "fill", "listening"]),
    kind: z.string(),
    prompt: z.string().min(1),
    optionsLanguage: z.enum(["target", "native"]),
    options: z.array(z.string().min(1)).min(2).max(4),
    correct: optionIndex,
    alternatives: z.array(optionIndex).default([]),
    feedback,
    topic: z.string().optional(),
    revisits: z.number().int().min(0).optional(),
    fill: z.object({ before: z.string(), after: z.string() }).optional(),
    listening: z
      .object({ clip: z.string(), translation: z.string(), meta: z.string() })
      .optional(),
  })
  .superRefine(checkOptions)
  .superRefine((value, ctx) => {
    if (value.variant === "fill" && !value.fill)
      ctx.addIssue({ code: "custom", message: "A fill exercise needs fill." })
    if (value.variant === "listening" && !value.listening) {
      ctx.addIssue({
        code: "custom",
        message: "A listening exercise needs listening.",
      })
    }
  })

export const matchExercise = z
  .object({
    type: z.literal("match"),
    kind: z.string(),
    prompt: z.string(),
    sub: z.string(),
    pairs: z
      .array(z.object({ phrase: z.string(), meaning: z.string() }))
      .min(2)
      .max(6),
    meaningOrder: z.array(z.string()),
    labels: z.object({
      phrases: z.string(),
      meanings: z.string(),
      empty: z.string(),
      joiner: z.string(),
    }),
    meaningsLanguage: z.enum(["target", "native"]).default("native"),
    explanation: z.string(),
    topic: z.string().optional(),
    revisits: z.number().int().min(0).optional(),
  })
  .superRefine((value, ctx) => {
    const meanings = value.pairs.map((pair) => pair.meaning).sort()
    const offered = [...value.meaningOrder].sort()
    if (JSON.stringify(meanings) !== JSON.stringify(offered)) {
      ctx.addIssue({
        code: "custom",
        message: "meaningOrder must list exactly the meanings of the pairs.",
      })
    }
  })

export const buildExercise = z
  .object({
    type: z.literal("build"),
    kind: z.string(),
    prompt: z.string(),
    sub: z.string(),
    tiles: z.array(z.string()).min(2),
    answer: z.array(optionIndex).min(2),
    feedback: z.object({ right: z.string(), wrong: z.string() }),
    topic: z.string().optional(),
    revisits: z.number().int().min(0).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.answer.some((index) => index >= value.tiles.length)) {
      ctx.addIssue({
        code: "custom",
        message: "An answer index is out of range.",
      })
    }
    if (new Set(value.answer).size !== value.answer.length) {
      ctx.addIssue({
        code: "custom",
        message: "A tile can only be used once in the answer.",
      })
    }
  })

export const translateExercise = z.object({
  type: z.literal("translate"),
  kind: z.string(),
  prompt: z.string(),
  source: z.string().min(1),
  accept: z.array(z.string().min(1)).min(1),
  feedback: z.object({ right: z.string(), wrong: z.string() }),
  topic: z.string().optional(),
  revisits: z.number().int().min(0).optional(),
})

export const speakExercise = z.object({
  type: z.literal("speak"),
  kind: z.string(),
  prompt: z.string(),
  /** The line to say aloud, shown and played. */
  target: z.string().min(1),
  native: z.string().min(1),
  /** Who says it in the recording (an avatar id); the narrator when unset. */
  speaker: person.refine((id) => id !== "me").optional(),
  /** Other ways of saying it that also count, e.g. "Tschüs" for "Tschüss". */
  accept: z.array(z.string().min(1)).default([]),
  feedback: z.object({ right: z.string(), wrong: z.string() }),
  topic: z.string().optional(),
  revisits: z.number().int().min(0).optional(),
})

const turn = z
  .object({
    speaker: voice,
    line: z.string(),
    translation: z.string(),
    task: z.string(),
    options: z
      .array(z.object({ target: z.string(), native: z.string() }))
      .min(2)
      .max(4),
    correct: optionIndex,
    alternatives: z.array(optionIndex).default([]),
    feedback,
    revisits: z.number().int().min(0).optional(),
  })
  .superRefine(checkOptions)

export const conversationExercise = z.object({
  type: z.literal("conversation"),
  kind: z.string(),
  prompt: z.string(),
  sub: z.string(),
  turns: z.array(turn).min(2).max(5),
  closing: z.object({ speaker: voice, target: z.string(), native: z.string() }),
  topic: z.string().optional(),
})

export const exerciseSchema = z.discriminatedUnion("type", [
  discoverExercise,
  tipExercise,
  choiceExercise,
  matchExercise,
  buildExercise,
  translateExercise,
  conversationExercise,
  speakExercise,
])

const vocabularyEntry = z.object({
  article: article.optional(),
  word: z.string().min(1),
  native: z.string().min(1),
  example: z.object({ target: z.string(), native: z.string() }),
})

export const lessonSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{3,64}$/),
    kind: z.enum(["lesson", "review"]),
    title: z.string(),
    titleInTarget: z.boolean(),
    titleEn: z.string(),
    goal: z.string(),
    minutes: z.number().int().positive(),
    xp: z.number().int().positive(),
    focus: z.string(),
    intro: z.object({
      speaker: z.object({ person, initials: z.string() }),
      target: z.string(),
      native: z.string(),
    }),
    phrases: z.array(z.string()),
    vocabulary: z.array(vocabularyEntry),
    practised: z.array(z.string()),
    canDo: z.array(z.string()),
    exercises: z.array(exerciseSchema).min(1).max(12),
    /**
     * Each exercise's permanent number, in the same order. Saved mistakes point at it, so it stays
     * with the exercise when others are inserted or moved. Unset for lessons in code, where it is the
     * exercise's position.
     */
    exerciseKeys: z.array(z.number().int().min(0).max(999)).optional(),
    revisitedLessons: z
      .array(
        z.object({ lessonId: z.string(), label: z.string(), title: z.string() })
      )
      .optional(),
  })
  .superRefine((lesson, ctx) => {
    const keys = lesson.exerciseKeys
    if (!keys) return
    if (
      keys.length !== lesson.exercises.length ||
      new Set(keys).size !== keys.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["exerciseKeys"],
        message: "Every exercise needs its own number.",
      })
  })

export type Voice = z.infer<typeof voice>
export type DiscoverExercise = z.infer<typeof discoverExercise>
export type TipExercise = z.infer<typeof tipExercise>
export type ChoiceExercise = z.infer<typeof choiceExercise>
export type MatchExercise = z.infer<typeof matchExercise>
export type BuildExercise = z.infer<typeof buildExercise>
export type ConversationExercise = z.infer<typeof conversationExercise>
export type ConversationTurn = z.infer<typeof turn>
export type TranslateExercise = z.infer<typeof translateExercise>
export type SpeakExercise = z.infer<typeof speakExercise>
export type Exercise = z.infer<typeof exerciseSchema>
export type Lesson = z.infer<typeof lessonSchema>
export type VocabularyEntry = z.infer<typeof vocabularyEntry>
export type GradedExercise =
  | ChoiceExercise
  | MatchExercise
  | BuildExercise
  | ConversationExercise
  | TranslateExercise
  | SpeakExercise

/** The permanent number of the exercise at a position (see exerciseKeys). */
export function exerciseKeyAt(
  lesson: Pick<Lesson, "exerciseKeys">,
  index: number
) {
  return lesson.exerciseKeys?.[index] ?? index
}

/** The exercise with a permanent number, or null when the lesson no longer has it. */
export function exerciseByKey(
  lesson: Pick<Lesson, "exerciseKeys" | "exercises">,
  key: number
) {
  const index = lesson.exerciseKeys ? lesson.exerciseKeys.indexOf(key) : key
  return lesson.exercises[index] ?? null
}

export function isGraded(exercise: Exercise): exercise is GradedExercise {
  return exercise.type !== "discover" && exercise.type !== "tip"
}

export function personalise(
  text: string,
  learner: { firstName: string; initials: string }
) {
  return text
    .replaceAll("%N", learner.firstName)
    .replaceAll("%I", learner.initials)
}

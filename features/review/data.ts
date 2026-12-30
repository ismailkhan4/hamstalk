import "server-only"

import { z } from "zod"

import { inCourse } from "@/features/learner/in-course"
import { isMissingTable } from "@/features/onboarding/data"
import type { createClient } from "@/lib/supabase/server"

import {
  legacyRate,
  previewLabels,
  strengthOf,
  whenLabel,
  type Memory,
  type Rating,
  type Strength,
} from "./scheduler"

type Supabase = Awaited<ReturnType<typeof createClient>>

export type ReviewCard = {
  itemKey: string
  article: string | null
  word: string
  native: string
  exampleTarget: string | null
  exampleNative: string | null
  strength: Strength
  lessonId: string
  /** When the word comes back after each answer, for the buttons. */
  when: Record<Rating, string>
}

const rowSchema = z.object({
  item_key: z.string(),
  article: z.string().nullable(),
  word: z.string(),
  en: z.string(),
  example_de: z.string().nullable(),
  example_en: z.string().nullable(),
  strength: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  lesson_id: z.string(),
  due_at: z.string(),
  review_count: z.number(),
  last_reviewed_at: z.string().nullable(),
  // FSRS memory; absent until adaptive.sql is applied.
  stability: z.number().nullable().optional(),
  difficulty: z.number().nullable().optional(),
  fsrs_state: z.number().optional(),
  lapses: z.number().optional(),
  scheduled_days: z.number().optional(),
  learning_steps: z.number().optional(),
})

const CARD_COLUMNS =
  "item_key, article, word, en, example_de, example_en, strength, lesson_id, due_at, review_count, last_reviewed_at"
const MEMORY_COLUMNS =
  "stability, difficulty, fsrs_state, lapses, scheduled_days, learning_steps"

/** Whether an error is a missing column: the FSRS columns before adaptive.sql. */
const missingColumn = (error: { code?: string } | null) =>
  error?.code === "42703"

export function memoryOf(row: z.infer<typeof rowSchema>): Memory {
  return {
    stability: row.stability ?? null,
    difficulty: row.difficulty ?? null,
    fsrsState: row.fsrs_state ?? 0,
    lapses: row.lapses ?? 0,
    scheduledDays: row.scheduled_days ?? 0,
    learningSteps: row.learning_steps ?? 0,
    reviewCount: row.review_count,
    lastReviewedAt: row.last_reviewed_at,
    dueAt: row.due_at,
  }
}

function toCard(row: z.infer<typeof rowSchema>, now: Date): ReviewCard {
  const fsrs = row.stability !== undefined
  const legacy = (rating: Rating) =>
    whenLabel(legacyRate(row.strength, rating, now).dueAt, now)
  return {
    itemKey: row.item_key,
    article: row.article,
    word: row.word,
    native: row.en,
    exampleTarget: row.example_de,
    exampleNative: row.example_en,
    strength:
      fsrs && row.stability !== null
        ? strengthOf(row.stability ?? null)
        : row.strength,
    lessonId: row.lesson_id,
    when: fsrs
      ? previewLabels(memoryOf(row), now)
      : {
          forgot: legacy("forgot"),
          hard: legacy("hard"),
          good: legacy("good"),
        },
  }
}

/** Due words, with FSRS memory when it exists. */
async function selectDue(
  supabase: Supabase,
  courseId: string,
  now: Date,
  limit: number
) {
  const query = (columns: string) =>
    inCourse(supabase.from("review_items").select(columns), courseId)
      .lte("due_at", now.toISOString())
      .order("due_at", { ascending: true })
      .limit(limit)
  const full = await query(`${CARD_COLUMNS}, ${MEMORY_COLUMNS}`)
  return missingColumn(full.error) ? query(CARD_COLUMNS) : full
}

export const SESSION_SIZE = 12

/** Words due now, oldest first. A session is capped so it stays a few minutes long. */
export async function loadDueCards(
  supabase: Supabase,
  courseId: string,
  now = new Date()
): Promise<ReviewCard[]> {
  const { data, error } = await selectDue(supabase, courseId, now, SESSION_SIZE)
  if (isMissingTable(error)) return []
  if (error)
    throw new Error(`Could not load the review (${error.code ?? "unknown"})`)
  return z
    .array(rowSchema)
    .parse(data)
    .map((row) => toCard(row, now))
}

export type NotebookCounts = { phrases: number; mistakes: number; due: number }

/** The numbers beside "Phrasebook", "Mistakes" and "Review" in the navigation. */
export async function loadNotebookCounts(
  supabase: Supabase,
  courseId: string,
  now = new Date()
): Promise<NotebookCounts> {
  const head = { count: "exact" as const, head: true }
  const [phrases, mistakes, due] = await Promise.all([
    inCourse(supabase.from("saved_phrases").select("id", head), courseId),
    inCourse(supabase.from("mistakes").select("id", head), courseId).is(
      "learned_at",
      null
    ),
    inCourse(supabase.from("review_items").select("id", head), courseId).lte(
      "due_at",
      now.toISOString()
    ),
  ])
  for (const result of [phrases, mistakes, due]) {
    if (isMissingTable(result.error)) return { phrases: 0, mistakes: 0, due: 0 }
    if (result.error) return { phrases: 0, mistakes: 0, due: 0 }
  }
  return {
    phrases: phrases.count ?? 0,
    mistakes: mistakes.count ?? 0,
    due: due.count ?? 0,
  }
}

export type ReviewOverview = {
  due: ReviewCard[]
  /** Words with a review behind them that were last rated "Need more practice". */
  needsPractice: number
  /** Every word in the learner's reviews, due or not. */
  total: number
  /** When the next word comes due, if none is due now. */
  nextDue: string | null
}

export async function loadReviewOverview(
  supabase: Supabase,
  courseId: string,
  now = new Date()
): Promise<ReviewOverview> {
  const head = { count: "exact" as const, head: true }
  const [due, total, weak, next] = await Promise.all([
    selectDue(supabase, courseId, now, 50),
    inCourse(supabase.from("review_items").select("id", head), courseId),
    inCourse(supabase.from("review_items").select("id", head), courseId)
      .eq("strength", 1)
      .gt("review_count", 0),
    inCourse(supabase.from("review_items").select("due_at"), courseId)
      .gt("due_at", now.toISOString())
      .order("due_at", { ascending: true })
      .limit(1),
  ])
  for (const result of [due, total, weak, next]) {
    if (isMissingTable(result.error))
      return { due: [], needsPractice: 0, total: 0, nextDue: null }
    if (result.error)
      throw new Error(
        `Could not load the review (${result.error.code ?? "unknown"})`
      )
  }
  return {
    due: z
      .array(rowSchema)
      .parse(due.data)
      .map((row) => toCard(row, now)),
    needsPractice: weak.count ?? 0,
    total: total.count ?? 0,
    nextDue:
      z.array(z.object({ due_at: z.string() })).parse(next.data)[0]?.due_at ??
      null,
  }
}

import { DEFAULT_COURSE } from "@/content/courses"

interface Filterable {
  like(column: string, pattern: string): this
  not(column: string, operator: string, value: unknown): this
}

/**
 * Keeps a query to rows that came from one course's lessons, so French words never turn up in a
 * German review. Lesson ids carry their course: `fr-a1-u1-l1`, and no prefix for German.
 */
export function inCourse<Query extends Filterable>(
  query: Query,
  courseId: string
): Query {
  return courseId === DEFAULT_COURSE.id
    ? query.not("lesson_id", "match", "^[a-z]{2}-")
    : query.like("lesson_id", `${courseId}-%`)
}

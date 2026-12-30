import type { Lesson } from "@/features/lessons/schema"

import { frenchSample } from "./fr/lessons/fr-a1-u1-l1"
import { hospitalSample } from "./de/samples/a1-h1-l1"

/**
 * Lessons that only the development preview opens: one in French, and one in German set in a
 * hospital. They prove that lessons work in any language and story. They aren't on a course map, and
 * a fluent speaker (for the ward, a nurse or nursing teacher) must check them before learners do.
 */
export const sampleLessons: readonly Lesson[] = [frenchSample, hospitalSample]

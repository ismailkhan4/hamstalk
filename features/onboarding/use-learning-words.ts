"use client"

import { useCourse, useStory } from "@/content/courses/context"

import { learningWords } from "./options"

/** The onboarding answers as they read for the course and story around this component. */
export function useLearningWords() {
  return learningWords(useCourse(), useStory())
}

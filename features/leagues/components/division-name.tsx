"use client"

import { useCourse } from "@/content/courses/context"

import { divisionName } from "../model"

/** A division's name in the language the viewer is learning. */
export function DivisionName({ division }: { division: number }) {
  const course = useCourse()
  return <span lang={course.lang}>{divisionName(course, division)}</span>
}

"use client"

import { createContext, useContext } from "react"

import { ACTIVE_COURSE, type Course } from "./index"

const CourseContext = createContext<Course>(ACTIVE_COURSE)

/** Everything inside teaches this course: its language, phrases, articles, voices and characters. */
export function CourseProvider({
  course,
  children,
}: {
  course: Course
  children: React.ReactNode
}) {
  return <CourseContext value={course}>{children}</CourseContext>
}

export function useCourse() {
  return useContext(CourseContext)
}

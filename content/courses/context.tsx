"use client"

import { createContext, useContext } from "react"

import {
  COURSES,
  DEFAULT_COURSE,
  mainStory,
  type Course,
  type Story,
} from "./index"
import type { TrackIds } from "./tracks"

type Setting = { course: Course; story: Story }

const CourseContext = createContext<Setting>({
  course: DEFAULT_COURSE,
  story: mainStory(DEFAULT_COURSE),
})

/** Everything inside teaches this course: its language, phrases, articles, voices and characters. */
export function CourseProvider({
  course,
  story = mainStory(course),
  children,
}: {
  course: Course
  story?: Story
  children: React.ReactNode
}) {
  return <CourseContext value={{ course, story }}>{children}</CourseContext>
}

/** The same, from ids, so the server doesn't send the course itself to the browser. */
export function TrackProvider({
  courseId,
  storyId,
  children,
}: TrackIds & { children: React.ReactNode }) {
  const course = COURSES[courseId] ?? DEFAULT_COURSE
  return (
    <CourseProvider
      course={course}
      story={course.stories.find(({ id }) => id === storyId)}
    >
      {children}
    </CourseProvider>
  )
}

export function useCourse() {
  return useContext(CourseContext).course
}

export function useStory() {
  return useContext(CourseContext).story
}

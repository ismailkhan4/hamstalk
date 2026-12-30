"use client"

import { useSyncExternalStore } from "react"

import type { Course } from "@/content/courses"
import { useCourse } from "@/content/courses/context"

/** Morning until about 11, day until about 6 pm, then evening. */
export function greetingFor(course: Course, hour: number) {
  const { morning, day, evening } = course.phrases
  if (hour >= 5 && hour < 11) return morning
  if (hour >= 11 && hour < 18) return day
  return evening
}

const subscribe = () => () => {}

export function TimeGreeting({ name }: { name: string }) {
  const course = useCourse()
  const greeting = useSyncExternalStore(
    subscribe,
    () => greetingFor(course, new Date().getHours()),
    () => course.phrases.hello
  )
  return (
    <span lang={course.lang}>
      {greeting}, {name}.
    </span>
  )
}

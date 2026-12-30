import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getLesson } from "@/content/courses/catalogue"
import { hasUnit } from "@/content/courses/tracks"
import { requireMember } from "@/features/dashboard/access"
import { AccessNotReady } from "@/features/dashboard/components/access-not-ready"
import { LessonView } from "@/features/dashboard/components/lesson-view"
import { loadCourses, loadLessonContent } from "@/features/dashboard/data"
import { findDashboardLesson } from "@/features/dashboard/model"
import { currentTrack } from "@/features/learner/track"

export const metadata: Metadata = { title: "Lesson" }

type Props = { params: Promise<{ courseId: string; lessonId: string }> }

export default async function DashboardLessonPage({ params }: Props) {
  const { courseId, lessonId } = await params
  if (!(await requireMember(`/dashboard/${courseId}/${lessonId}`)))
    return <AccessNotReady />
  const course = (await loadCourses()).find(({ id }) => id === courseId)
  const place = course && findDashboardLesson(course, lessonId)
  if (!place) notFound()

  const [{ history, content }, track] = await Promise.all([
    loadLessonContent(lessonId),
    currentTrack(),
  ])
  // Learners still get lessons through the app's own map, and only from the story they follow.
  const canTry = getLesson(lessonId) !== null && hasUnit(track, place.unit.id)
  return (
    <LessonView
      course={course}
      {...place}
      history={history}
      content={content}
      tryHref={canTry ? `/learn/${lessonId}` : null}
    />
  )
}

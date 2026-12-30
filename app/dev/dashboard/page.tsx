import { notFound } from "next/navigation"

import { german } from "@/content/courses/de/course"
import { levels } from "@/content/courses/de/curriculum"
import { lessons } from "@/content/courses/de/lessons/registry"
import { french } from "@/content/courses/fr/course"
import { LEVELS } from "@/content/courses/catalogue"
import { sampleLessons } from "@/content/courses/samples"
import { buildCourseRecords } from "@/features/content/records"
import { CourseMapView } from "@/features/dashboard/components/course-map-view"
import { LanguagesView } from "@/features/dashboard/components/languages-view"
import { LessonView } from "@/features/dashboard/components/lesson-view"
import {
  coursesFrom,
  findDashboardLesson,
  type CourseRows,
} from "@/features/dashboard/model"
import { devPreviewsEnabled } from "@/lib/dev-preview"

type Props = { searchParams: Promise<{ course?: string; lesson?: string }> }

const frenchLessons = sampleLessons.filter(({ id }) => id.startsWith("fr-"))

/** The rows the import would write: German open, French hidden, and one lesson being rewritten. */
function sampleRows(): CourseRows {
  const all = [
    buildCourseRecords(german, levels, lessons).records,
    buildCourseRecords(french, LEVELS.fr ?? [], frenchLessons).records,
  ]
  return {
    courses: all.map(({ course }, position) => ({
      ...course,
      position,
      status: position === 0 ? "open" : "hidden",
    })),
    levels: all.flatMap(({ course, levels }) =>
      levels.map((level) => ({ ...level, course_id: course.id }))
    ),
    units: all.flatMap(({ course, units }) =>
      units.map((unit) => ({ ...unit, course_id: course.id }))
    ),
    lessons: all.flatMap(({ lessons }) =>
      lessons.map(({ id, unit_id, position, details, content }) => ({
        id,
        unit_id,
        position,
        details,
        live_version_id: content ? `${id}-v1` : null,
      }))
    ),
    drafts: [{ lesson_id: "a1-u1-l2" }],
  } as CourseRows
}

/** Development only: the dashboard with the course from the code. `?course=de&lesson=a1-u1-l1`. */
export default async function DevDashboardPage({ searchParams }: Props) {
  if (!devPreviewsEnabled) notFound()
  const params = await searchParams
  const courses = coursesFrom(sampleRows())
  if (!params.course) return <LanguagesView courses={courses} />
  const course = courses.find(({ id }) => id === params.course)
  if (!course) notFound()
  if (!params.lesson) return <CourseMapView course={course} />
  const place = findDashboardLesson(course, params.lesson)
  if (!place) notFound()
  const lesson = [...lessons, ...frenchLessons].find(
    ({ id }) => id === params.lesson
  )
  return (
    <LessonView
      course={course}
      {...place}
      content={lesson ? { ok: true, lesson } : null}
      history={
        lesson
          ? [
              {
                id: "v1",
                number: 1,
                status: "released",
                date: "2026-12-31T00:00:00Z",
                live: true,
              },
            ]
          : []
      }
      tryHref={lesson ? `/dev/lesson?id=${lesson.id}` : null}
    />
  )
}

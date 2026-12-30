import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { requireMember } from "@/features/dashboard/access"
import { AccessNotReady } from "@/features/dashboard/components/access-not-ready"
import { CourseMapView } from "@/features/dashboard/components/course-map-view"
import { loadCourses } from "@/features/dashboard/data"

export const metadata: Metadata = { title: "Course map" }

type Props = { params: Promise<{ courseId: string }> }

export default async function CourseMapPage({ params }: Props) {
  const { courseId } = await params
  if (!(await requireMember(`/dashboard/${courseId}`)))
    return <AccessNotReady />
  const course = (await loadCourses()).find(({ id }) => id === courseId)
  if (!course) notFound()
  return <CourseMapView course={course} />
}

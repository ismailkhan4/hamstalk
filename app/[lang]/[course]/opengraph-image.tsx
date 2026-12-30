import { notFound } from "next/navigation"

import { landingCopy } from "@/features/landing/copy"
import {
  COURSE_SLUGS,
  COURSES,
  courseFromSlug,
  isLocale,
  LOCALES,
} from "@/lib/i18n"
import { ogCard, OG_SIZE } from "@/lib/og-card"

export const alt = "Hamstalk"
export const size = OG_SIZE
export const contentType = "image/png"

export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    COURSES.map((course) => ({ lang, course: COURSE_SLUGS[course] }))
  )
}

/** The landing page's own headline, in its own language. */
export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; course: string }>
}) {
  const { lang, course: slug } = await params
  const course = courseFromSlug(slug)
  if (!isLocale(lang) || !course) notFound()
  return ogCard(landingCopy(lang, course).hero.title)
}

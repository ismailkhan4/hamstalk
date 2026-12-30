import type { MetadataRoute } from "next"

import { COURSES, landingPath, LOCALES } from "@/lib/i18n"
import { LEGAL_PATHS } from "@/lib/legal"
import { publicOrigin } from "@/lib/site-origin"

/** The public pages search engines should know about: each course's landing page, in
 * each language, and the legal pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicOrigin()
  const landing = COURSES.flatMap((course) => {
    const languages = Object.fromEntries(
      LOCALES.map((code) => [code, `${base}${landingPath(code, course)}`])
    )
    return LOCALES.map((code) => ({
      url: `${base}${landingPath(code, course)}`,
      alternates: { languages },
    }))
  })
  const legal = Object.values(LEGAL_PATHS).map((path) => ({
    url: `${base}${path}`,
  }))
  return [...landing, ...legal]
}

import type { Metadata } from "next"

import { requireMember } from "@/features/dashboard/access"
import { AccessNotReady } from "@/features/dashboard/components/access-not-ready"
import { LanguagesView } from "@/features/dashboard/components/languages-view"
import { loadCourses } from "@/features/dashboard/data"

export const metadata: Metadata = { title: "Languages" }

export default async function LanguagesPage() {
  if (!(await requireMember("/dashboard"))) return <AccessNotReady />
  return <LanguagesView courses={await loadCourses()} />
}

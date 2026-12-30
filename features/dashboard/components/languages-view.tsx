import { ChevronRight, Languages } from "lucide-react"
import Link from "next/link"

import { EmptyState } from "@/components/feedback/empty-state"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

import { tally, unitsOf, type DashboardCourse } from "../model"
import { DashboardShell } from "./dashboard-shell"
import { ProgressMeter } from "./progress-meter"

export function LanguagesView({
  courses,
  basePath = "/dashboard",
}: {
  courses: DashboardCourse[]
  basePath?: string
}) {
  return (
    <DashboardShell crumbs={[{ label: "Languages" }]}>
      <h1 className="font-display text-h1 font-bold">Languages</h1>
      <p className="mt-2 max-w-[60ch] text-body-lg text-secondary-text">
        Every course, and how much of it learners can take today.
      </p>
      {courses.length === 0 && (
        <EmptyState icon={Languages} title="No courses in the database yet">
          Run the lessons file from the setup folder in Supabase, then reload
          this page.
        </EmptyState>
      )}
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {courses.map((course) => {
          const units = unitsOf(course)
          const all = tally(units)
          return (
            <li key={course.id}>
              <Card
                variant="interactive"
                padding="lg"
                className="relative flex h-full flex-col"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-h3 font-bold">
                      <Link
                        href={`${basePath}/${course.id}`}
                        className="outline-none after:absolute after:inset-0"
                      >
                        {course.language}
                      </Link>
                    </h2>
                    <p lang={course.lang} className="text-secondary-text">
                      {course.endonym}
                    </p>
                  </div>
                  <Badge tone={course.open ? "primary" : "neutral"}>
                    {course.open ? "Open to learners" : "Hidden"}
                  </Badge>
                </div>
                <ul className="mt-5 flex flex-col gap-1 text-sm">
                  {course.stories.map((story) => {
                    const count = units.filter(
                      (unit) => unit.storyId === story.id
                    ).length
                    return (
                      <li
                        key={story.id}
                        className="flex justify-between gap-3 border-t border-border-subtle py-2"
                      >
                        <span className="font-semibold">{story.name}</span>
                        <span className="text-secondary-text">
                          {count === 0
                            ? "No units yet"
                            : `${count} ${count === 1 ? "unit" : "units"}`}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-auto flex items-end gap-4 pt-4">
                  <div className="flex-1">
                    <ProgressMeter live={all.live} total={all.lessons} />
                  </div>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-5 text-muted-foreground"
                  />
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </DashboardShell>
  )
}

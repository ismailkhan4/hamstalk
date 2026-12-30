import { ChevronRight } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

import {
  tally,
  unitsOf,
  type DashboardCourse,
  type DashboardLesson,
} from "../model"
import { DashboardShell } from "./dashboard-shell"
import { ProgressMeter } from "./progress-meter"

export function LessonState({
  lesson,
}: {
  lesson: Pick<DashboardLesson, "live" | "draft">
}) {
  return (
    <span className="flex shrink-0 gap-1.5">
      {lesson.draft && (
        <Badge tone="warning" size="sm">
          Draft
        </Badge>
      )}
      {lesson.live ? (
        <Badge tone="primary" size="sm">
          Live
        </Badge>
      ) : (
        !lesson.draft && (
          <Badge appearance="outline" size="sm">
            Not written
          </Badge>
        )
      )}
    </span>
  )
}

export function CourseMapView({
  course,
  basePath = "/dashboard",
}: {
  course: DashboardCourse
  basePath?: string
}) {
  const all = tally(unitsOf(course))
  const storyName = new Map(course.stories.map(({ id, name }) => [id, name]))

  return (
    <DashboardShell
      crumbs={[
        { label: "Languages", href: basePath },
        { label: course.language },
      ]}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-h1 font-bold">
              {course.language}
            </h1>
            <Badge tone={course.open ? "primary" : "neutral"}>
              {course.open ? "Open to learners" : "Hidden"}
            </Badge>
          </div>
          <p className="mt-2 text-body-lg text-secondary-text">
            {course.levels.length} levels, {all.units} units and {all.lessons}{" "}
            lessons on the map.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <ProgressMeter live={all.live} total={all.lessons} />
        </div>
      </div>

      <nav aria-label="Levels" className="mt-8 flex flex-wrap gap-2">
        {course.levels.map((level) => {
          const { live, lessons } = tally(level.units)
          return (
            <a
              key={level.code}
              href={`#${level.code}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold hover:border-input"
            >
              {level.code}
              <span className="font-normal text-secondary-text">
                {lessons === 0 ? "No lessons yet" : `${live} of ${lessons}`}
              </span>
            </a>
          )
        })}
      </nav>

      {course.levels.map((level) => (
        <section
          key={level.code}
          id={level.code}
          aria-labelledby={`${level.code}-title`}
          className="mt-12 scroll-mt-6"
        >
          <h2
            id={`${level.code}-title`}
            className="font-display text-h2 font-bold"
          >
            {level.code} · {level.name}
          </h2>
          <p className="mt-1 max-w-[70ch] text-secondary-text">
            {level.description}
          </p>
          <ol className="mt-5 grid items-start gap-4 lg:grid-cols-2">
            {level.units.map((unit) => (
              <li key={unit.id} className="min-w-0">
                <Card padding="none" className="overflow-hidden">
                  <div className="px-4 py-3.5 sm:px-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="font-bold">
                        Unit {unit.number} · {unit.title}
                      </h3>
                      {course.stories.length > 1 && (
                        <span className="text-xs text-muted-foreground">
                          {storyName.get(unit.storyId) ?? unit.storyId}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-secondary-text">
                      {unit.summary}
                    </p>
                  </div>
                  {unit.lessons.length === 0 ? (
                    <p className="border-t border-border-subtle px-4 py-3 text-sm text-muted-foreground sm:px-5">
                      No lessons yet
                    </p>
                  ) : (
                    <ol>
                      {unit.lessons.map((lesson, index) => (
                        <li
                          key={lesson.id}
                          className="border-t border-border-subtle"
                        >
                          <Link
                            href={`${basePath}/${course.id}/${lesson.id}`}
                            className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm hover:bg-accent sm:px-5"
                          >
                            <span className="w-12 shrink-0 text-muted-foreground">
                              {lesson.kind === "review"
                                ? "Review"
                                : `${unit.number}.${index + 1}`}
                            </span>
                            <span
                              lang={
                                lesson.titleInTarget ? course.lang : undefined
                              }
                              className="min-w-0 flex-1 font-semibold"
                            >
                              {lesson.title}
                            </span>
                            <LessonState lesson={lesson} />
                            <ChevronRight
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted-foreground"
                            />
                          </Link>
                        </li>
                      ))}
                    </ol>
                  )}
                </Card>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </DashboardShell>
  )
}

import { FileText, Play } from "lucide-react"
import Link from "next/link"

import { Alert } from "@/components/feedback/alert"
import { EmptyState } from "@/components/feedback/empty-state"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card } from "@/components/ui/card"
import { exerciseKeyAt, type Lesson } from "@/features/lessons/schema"

import type {
  DashboardCourse,
  DashboardLesson,
  DashboardLevel,
  DashboardUnit,
  LessonVersion,
} from "../model"
import { LessonState } from "./course-map-view"
import { DashboardShell } from "./dashboard-shell"
import { EXERCISE_NAME, ExerciseContent } from "./exercise-content"

const day = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
})

const VERSION_STATE = {
  draft: "Draft",
  review: "In review",
  released: "Released",
} as const

/** Lessons write the learner's name as %N and their initials as %I; say so in words. */
const readable = (lesson: Lesson) =>
  JSON.parse(
    JSON.stringify(lesson)
      .replaceAll("%N", "[name]")
      .replaceAll("%I", "[initials]")
  ) as Lesson

export function LessonView({
  course,
  level,
  unit,
  lesson,
  content,
  history,
  tryHref,
  basePath = "/dashboard",
}: {
  course: DashboardCourse
  level: DashboardLevel
  unit: DashboardUnit
  lesson: DashboardLesson
  /** Null while nothing is written. */
  content: { ok: true; lesson: Lesson } | { ok: false; message: string } | null
  history: LessonVersion[]
  /** Set when this member can take the lesson as a learner. */
  tryHref: string | null
  basePath?: string
}) {
  const written = content?.ok ? readable(content.lesson) : null
  const facts = [
    ["Length", `${lesson.minutes} min`],
    ["Exercises", written ? String(written.exercises.length) : "None yet"],
    ["Points", written ? `${written.xp} XP` : "Not set"],
    ["Number", lesson.id],
  ]
  return (
    <DashboardShell
      crumbs={[
        { label: "Languages", href: basePath },
        { label: course.language, href: `${basePath}/${course.id}` },
        {
          label: `${level.code} Unit ${unit.number}`,
          href: `${basePath}/${course.id}#${level.code}`,
        },
        { label: lesson.title },
      ]}
    >
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1
              lang={lesson.titleInTarget ? course.lang : undefined}
              className="font-display text-h1 font-bold"
            >
              {lesson.title}
            </h1>
            <LessonState lesson={lesson} />
          </div>
          {lesson.goal && (
            <p className="mt-2 max-w-[60ch] text-body-lg text-secondary-text">
              {lesson.goal}
            </p>
          )}
        </div>
        {tryHref && (
          <Link
            href={tryHref}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <Play aria-hidden="true" />
            Try it as a learner
          </Link>
        )}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 border-y border-border sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="py-3">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>

      {content && !content.ok && (
        <Alert
          tone="error"
          title="This lesson has a problem"
          className="mt-6 break-words"
        >
          {content.message}
        </Alert>
      )}
      {!content && (
        <EmptyState icon={FileText} title="Not written yet">
          Learners see this lesson on their path as “not built yet”.
        </EmptyState>
      )}

      {written && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-labelledby="exercises-title" className="min-w-0">
            <h2 id="exercises-title" className="font-display text-h3 font-bold">
              Exercises
            </h2>
            <ol className="mt-4 flex flex-col gap-4">
              {written.exercises.map((exercise, index) => (
                <li key={exerciseKeyAt(written, index)}>
                  <Card>
                    <p className="text-sm text-muted-foreground">
                      {index + 1} · {EXERCISE_NAME[exercise.type]}
                    </p>
                    <h3 className="mt-0.5 mb-4 font-bold">
                      {"prompt" in exercise ? exercise.prompt : exercise.title}
                    </h3>
                    <div className="flex flex-col gap-3">
                      <ExerciseContent exercise={exercise} lang={course.lang} />
                    </div>
                  </Card>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex flex-col gap-8">
            {written.vocabulary.length > 0 && (
              <section aria-labelledby="words-title">
                <h2 id="words-title" className="font-display text-h3 font-bold">
                  Words
                </h2>
                <ul className="mt-3">
                  {written.vocabulary.map(({ article, word, native }) => (
                    <li
                      key={word}
                      className="flex justify-between gap-4 border-t border-border-subtle py-2 text-sm"
                    >
                      <span lang={course.lang} className="font-semibold">
                        {article}
                        {article && !/[’']$/.test(article) ? " " : ""}
                        {word}
                      </span>
                      <span className="text-right text-secondary-text">
                        {native}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="versions-title">
              <h2
                id="versions-title"
                className="font-display text-h3 font-bold"
              >
                Versions
              </h2>
              <ol className="mt-3">
                {history.map((version) => (
                  <li
                    key={version.id}
                    className="flex items-center justify-between gap-3 border-t border-border-subtle py-2 text-sm"
                  >
                    <span>
                      <b>Version {version.number}</b>
                      <span className="block text-secondary-text">
                        {VERSION_STATE[version.status]}{" "}
                        <time dateTime={version.date}>
                          {day.format(new Date(version.date))}
                        </time>
                      </span>
                    </span>
                    {version.live && (
                      <Badge tone="primary" size="sm">
                        Live
                      </Badge>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

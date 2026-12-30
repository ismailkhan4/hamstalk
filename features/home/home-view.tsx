import { Suspense } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { isLessonAvailable } from "@/content/courses/catalogue"
import { HowItWorks, PlanPanel, TeamCard } from "./home-panels"
import { MissionCard } from "./mission-card"
import { TodayPlan } from "@/features/economy/components/today-plan"
import type { Economy } from "@/features/economy/model"
import { LeagueCard } from "@/features/leagues/components/league-card"
import type { League } from "@/features/leagues/model"
import { dayAtCompany } from "@/features/learner/day-at-company"
import type { Learner } from "@/features/learner/load-learner"
import { isPreviewLevel } from "@/features/onboarding/plan"
import {
  a1Units,
  currentUnitNumber,
  homeLevel,
  nextLesson,
} from "@/features/path/model"
import { LineStrip } from "@/features/path/components/line-strip"
import { currentSection, transitLine } from "@/features/path/transit"
import { TodayPanel } from "@/features/streaks/components/today-panel"

type HomeViewProps = Pick<
  Learner,
  "name" | "firstName" | "preferences" | "track" | "progress"
> & {
  email: string
  counts?: Learner["counts"]
  completedStandups: string[]
  /** Null until economy.sql is applied. */
  economy: Economy | null
  /** Null until leagues.sql is applied. */
  league?: League | null
}

export function HomeView({
  name,
  firstName,
  email,
  preferences,
  track,
  progress,
  counts,
  completedStandups,
  economy,
  league = null,
}: HomeViewProps) {
  const { course, story } = track
  const line = transitLine(
    track,
    "A1",
    preferences.startLevel,
    progress,
    completedStandups
  )
  const section = currentSection(line)
  const next = nextLesson(track, preferences.startLevel, progress)
  const currentUnit = currentUnitNumber(track, preferences.startLevel, progress)
  const preview = preferences.startLevel
    ? isPreviewLevel(track, preferences.startLevel)
    : false
  const level = homeLevel(track, preferences.startLevel)
  const nothingDone = progress.length === 0
  const nextOpen = next ? isLessonAvailable(next.lesson.id) : false

  const message = !next
    ? "You’ve finished every lesson that exists so far."
    : nothingDone && nextOpen
      ? `Welcome to the team. Your first mission takes about ${next.lesson.minutes} minutes.`
      : nothingDone
        ? "Welcome to the team. Your first lessons are being built and will open here as soon as they’re ready."
        : next.resumeAt !== null
          ? `Welcome back. ${next.lesson.title} is saved at exercise ${next.resumeAt + 1}.`
          : next.lesson.goal
            ? `Next: ${next.lesson.goal.charAt(0).toLowerCase()}${next.lesson.goal.slice(1).replace(/\.$/, "")}.`
            : `Next: ${next.lesson.title}.`

  return (
    <AppShell name={name} email={email} counts={counts}>
      <main
        id="main"
        className="mx-auto grid max-w-(--content-max) gap-10 px-4 py-8 sm:px-6 lg:px-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-12"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">
                Day {dayAtCompany(preferences.startedAt)} at{" "}
                {story.world.company}
              </p>
              <h1
                lang={course.lang}
                className="mt-1 font-voice text-[clamp(40px,4.5vw,56px)] leading-tight"
              >
                {course.phrases.greeting.replace("%N", firstName)}
              </h1>
              <p className="mt-2 max-w-[56ch] text-body-lg text-secondary-text">
                {message}
              </p>
            </div>
            <span className="rounded-lg bg-level-a1-subtle px-3 py-2 text-sm font-bold text-level-a1">
              {preview
                ? `${level} · preview`
                : `A1 · Unit ${Math.min(currentUnit, a1Units(track).length)}`}
            </span>
          </header>
          {preview && (
            <p className="rounded-xl border border-info-border bg-info-subtle p-4 text-sm text-info-text">
              Lessons at {level} are planned but not built yet. Until they are,
              you can start with A1 Unit 1, or look at your {level} path as a
              preview.
            </p>
          )}
          <Suspense fallback={null}>
            <TodayPanel />
          </Suspense>
          {section && (
            <LineStrip course={course} line={line} section={section} />
          )}
          {next && (
            <MissionCard
              course={course}
              next={next}
              missionNumber={
                preferences.startLevel === "beginner" && next.unit.number === 1
                  ? next.index + 1
                  : null
              }
              firstName={firstName}
            />
          )}
          {economy && <TodayPlan course={course} economy={economy} />}
          {league && <LeagueCard course={course} league={league} />}
          <TeamCard story={story} name={name} />
        </div>
        <aside
          className="flex flex-col gap-8 xl:border-l xl:border-border-subtle xl:pl-8"
          aria-label="Your plan and path"
        >
          <PlanPanel track={track} preferences={preferences} />
          <HowItWorks />
        </aside>
      </main>
    </AppShell>
  )
}

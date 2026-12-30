import {
  ArrowRight,
  Check,
  Lock,
  MessageSquare,
  Ticket,
  Users,
} from "lucide-react"
import Link from "next/link"

import { Avatar } from "@/components/learning/avatar"
import { TargetText } from "@/components/learning/target-text"
import { AppShell } from "@/components/layout/app-shell"
import { buttonVariants } from "@/components/ui/button-variants"
import { getUnit } from "@/content/courses/catalogue"
import { hasUnit, type Track } from "@/content/courses/tracks"
import { TICKET_UNIT_ID } from "@/content/courses/de/team-tasks"
import { getStandup, standups } from "@/content/courses/de/standup"
import { dayAtCompany } from "@/features/learner/day-at-company"
import type { NotebookCounts } from "@/features/review/data"
import {
  a1Units,
  isUnitCompleted,
  type LessonProgress,
} from "@/features/path/model"
import { RoleplayList } from "@/features/roleplay/components/roleplay-list"
import { cn } from "@/lib/utils"

import { playableStandup, standupState, type StandupState } from "./model"

type TeamViewProps = {
  name: string
  email: string
  counts?: NotebookCounts
  track: Track
  startedAt: string | null
  progress: LessonProgress[]
  /** Whether AI roleplays are switched on. */
  ai?: boolean
  completedStandups: string[]
}

const stateLabel: Record<StandupState, string> = {
  done: "Done",
  ready: "Ready",
  locked: "Locked",
  planned: "Planned",
}

export function TeamView({
  name,
  email,
  counts,
  track,
  startedAt,
  progress,
  ai = false,
  completedStandups,
}: TeamViewProps) {
  const { course, story } = track
  const units = a1Units(track)
  const unitIds = standups
    .map((standup) => standup.unitId)
    .filter((id) => hasUnit(track, id))
  const hasTasks = hasUnit(track, TICKET_UNIT_ID)
  const playable = playableStandup(progress, unitIds)
  const featuredId = playable ?? unitIds[0]
  const featured = featuredId ? getStandup(featuredId) : null
  const featuredState = featuredId
    ? standupState(featuredId, progress, completedStandups)
    : "planned"
  const featuredUnit = units.find((unit) => unit.id === featuredId)
  const tasksUnit = getUnit(TICKET_UNIT_ID)
  const tasksOpen = tasksUnit ? isUnitCompleted(tasksUnit, progress) : false

  return (
    <AppShell name={name} email={email} counts={counts}>
      <main
        id="main"
        className="mx-auto max-w-(--content-max) px-4 py-8 sm:px-6 lg:px-10"
      >
        <p className="text-sm text-muted-foreground">
          {story.world.company} · {story.world.city} · a fictional team
        </p>
        <h1 className="mt-1 font-display text-h1 font-bold">Your team</h1>
        <p className="mt-2 max-w-[62ch] text-body-lg text-secondary-text">
          Day {dayAtCompany(startedAt)} at {story.world.company}. This is an
          educational simulation: the team is made up, and nothing you do here
          is sent to a real person, company or tool.
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] xl:gap-14">
          <div className="min-w-0">
            <h2 className="font-display text-h2 font-bold">
              Today with your team
            </h2>

            {!hasTasks && (
              <p className="mt-3 rounded-2xl border border-dashed border-input p-5 text-secondary-text">
                Conversations and tasks with this team are still being written.
                Your lessons are where you meet them for now.
              </p>
            )}

            {featured && featuredUnit && (
              <section
                aria-labelledby="standup-title"
                className={cn(
                  "mt-4 rounded-2xl p-5 sm:p-6",
                  featuredState === "ready"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card"
                )}
              >
                <p
                  className={cn(
                    "text-sm font-semibold",
                    featuredState === "ready"
                      ? "opacity-90"
                      : "text-muted-foreground"
                  )}
                >
                  09:30 · meeting room
                </p>
                <h3 id="standup-title" className="mt-1 text-xl font-bold">
                  Daily standup with Lena
                </h3>
                <p
                  className={cn(
                    "mt-1",
                    featuredState === "ready"
                      ? "opacity-90"
                      : "text-secondary-text"
                  )}
                >
                  {featured.prompts.length} short prompts, using only the{" "}
                  {course.language} from Unit {featuredUnit.number}.
                </p>
                <TargetText as="p" className="mt-3 text-xl">
                  {featured.line.target}
                </TargetText>
                <div className="mt-4">
                  {featuredState === "locked" && (
                    <p className="flex items-center gap-2 text-sm text-secondary-text">
                      <Lock aria-hidden="true" className="size-4" />
                      Opens when you finish Unit {featuredUnit.number}.
                      <Link
                        href={`/path?level=${featuredUnit.level.toLowerCase()}#${featuredUnit.id}`}
                        className="font-semibold text-primary-text underline underline-offset-[3px]"
                      >
                        See the unit
                      </Link>
                    </p>
                  )}
                  {featuredState === "ready" && (
                    <Link
                      href="/team/standup"
                      className={cn(
                        buttonVariants({ size: "lg", variant: "secondary" })
                      )}
                    >
                      Join standup
                      <ArrowRight aria-hidden="true" data-icon="inline-end" />
                    </Link>
                  )}
                  {featuredState === "done" && (
                    <div className="flex flex-wrap items-center gap-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-success-text">
                        <Check aria-hidden="true" className="size-4" />
                        Standup done
                      </p>
                      <Link
                        href="/team/standup"
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Play it again
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            )}

            {hasTasks && (
              <>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      icon: <Ticket aria-hidden="true" className="size-4" />,
                      kind: "Task · 11:00",
                      title: "Ticket HAMS-142: test the new sign-in",
                      text: "Read the ticket and tell Lena what you’re doing today.",
                      href: "/team/tickets/HAMS-142",
                      action: "Open ticket",
                    },
                    {
                      icon: (
                        <MessageSquare aria-hidden="true" className="size-4" />
                      ),
                      kind: "Message · 14:02",
                      title: "Jonas needs a quick review",
                      text: "Read his message and reply the way a colleague would.",
                      href: "/team/chat",
                      action: "Read and reply",
                    },
                  ].map((task) => (
                    <li
                      key={task.href}
                      className={cn(
                        "rounded-2xl p-5",
                        tasksOpen
                          ? "border border-border bg-card"
                          : "border border-dashed border-input"
                      )}
                    >
                      <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                        {task.icon}
                        {task.kind}
                        {!tasksOpen && " · locked"}
                      </p>
                      <p className="mt-2 font-semibold">{task.title}</p>
                      <p className="mt-1 text-sm text-secondary-text">
                        {tasksOpen
                          ? task.text
                          : `Opens when you finish Unit ${tasksUnit?.number}. It uses the ${course.language} from that unit.`}
                      </p>
                      {tasksOpen && (
                        <Link
                          href={task.href}
                          className={cn(
                            buttonVariants({ variant: "outline" }),
                            "mt-3"
                          )}
                        >
                          {task.action}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted-foreground">
                  These are practice tasks. The tickets and messages are made
                  up, and nothing you answer is sent to a person or saved.
                </p>
              </>
            )}

            <RoleplayList track={track} progress={progress} ai={ai} />

            {unitIds.length > 0 && (
              <section aria-labelledby="ladder" className="mt-10">
                <h2 id="ladder" className="font-display text-h2 font-bold">
                  Your standup, unit by unit
                </h2>
                <p className="mt-1 text-secondary-text">
                  Each unit adds one step, written only with {course.language}{" "}
                  that unit has taught.
                </p>
                <ol className="mt-4 divide-y divide-border-subtle rounded-xl border border-border-subtle">
                  {units.map((unit) => {
                    const state = standupState(
                      unit.id,
                      progress,
                      completedStandups
                    )
                    return (
                      <li
                        key={unit.id}
                        className="flex items-center justify-between gap-4 px-4 py-3"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm text-muted-foreground">
                            Unit {unit.number}
                          </span>
                          <span className="block truncate font-semibold">
                            {unit.title}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 text-sm font-semibold",
                            state === "done" && "text-success-text",
                            state === "ready" && "text-primary-text",
                            (state === "locked" || state === "planned") &&
                              "text-muted-foreground"
                          )}
                        >
                          {stateLabel[state]}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )}
          </div>

          <aside aria-labelledby="who" className="lg:pt-1">
            <h2 id="who" className="flex items-center gap-2 font-bold">
              <Users
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
              Who’s who
            </h2>
            <ul className="mt-3 divide-y divide-border-subtle">
              {story.cast.slice(0, 4).map((person) => (
                <li key={person.id} className="flex items-center gap-3 py-3">
                  <Avatar
                    person={person.id}
                    initials={person.initials}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {person.fullName ?? person.name}
                    </p>
                    <p className="text-sm text-secondary-text">
                      {person.note ?? person.role}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </AppShell>
  )
}

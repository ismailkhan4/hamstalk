"use client"

import { getUnit } from "@/content/courses/catalogue"
import { DEFAULT_TRACK } from "@/content/courses/tracks"
import { getStandup } from "@/content/courses/de/standup"
import type { LessonProgress } from "@/features/path/model"

import { ChatScreen } from "./chat-screen"
import { StandupSession } from "./standup-session"
import { TicketScreen } from "./ticket-screen"
import { TeamView } from "./team-view"

export type TeamPreviewView =
  | "locked"
  | "ready"
  | "done"
  | "standup"
  | "standup-save-fails"
  | "ticket"
  | "chat"

const finishedUnit: LessonProgress[] = ["a1-u1", "a1-u2", "a1-u3"]
  .flatMap((id) => getUnit(id)?.lessons ?? [])
  .map((lesson) => ({
    lessonId: lesson.id,
    status: "completed",
    step: 0,
    xp: 30,
  }))

const shell = {
  name: "Sam Haddad",
  email: "sam@example.com",
  counts: { phrases: 6, mistakes: 3, due: 6 },
}

export function TeamPreview({ view }: { view: TeamPreviewView }) {
  if (view === "ticket") return <TicketScreen shell={shell} firstName="Sam" />
  if (view === "chat") return <ChatScreen shell={shell} firstName="Sam" />
  const standup = getStandup("a1-u1")
  if ((view === "standup" || view === "standup-save-fails") && standup)
    return (
      <StandupSession
        standup={standup}
        firstName="Sam"
        initials="SH"
        onComplete={async () =>
          view === "standup"
            ? { ok: true }
            : {
                ok: false,
                message:
                  "Your standup wasn’t saved. Check your connection and finish it again.",
              }
        }
      />
    )

  return (
    <TeamView
      {...shell}
      track={DEFAULT_TRACK}
      startedAt="2026-10-12T08:00:00Z"
      progress={view === "locked" ? [] : finishedUnit}
      completedStandups={view === "done" ? ["a1-u3"] : []}
    />
  )
}

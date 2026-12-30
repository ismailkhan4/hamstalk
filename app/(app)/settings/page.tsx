import type { Metadata } from "next"

import { loadLearner } from "@/features/learner/load-learner"
import { choosableTracks } from "@/features/learner/track"
import { DatabaseNotReady } from "@/features/onboarding/database-not-ready"
import { loadReminderSetup } from "@/features/reminders/data"
import { SettingsClient } from "@/features/settings/settings-client"

export const metadata: Metadata = { title: "Profile and settings" }

export default async function SettingsPage() {
  const learner = await loadLearner("/settings")
  if (learner === "database-not-ready") return <DatabaseNotReady />
  const reminderSetup = await loadReminderSetup(learner.user.id)

  return (
    <SettingsClient
      // A new language brings its own starting level, so the screen starts afresh.
      key={learner.track.course.id}
      shell={{
        name: learner.name,
        email: learner.user.email,
        counts: learner.counts,
      }}
      preferences={{
        ...learner.preferences,
        courseId: learner.track.course.id,
        storyId: learner.track.story.id,
      }}
      choices={choosableTracks()}
      reminderSetup={reminderSetup}
    />
  )
}

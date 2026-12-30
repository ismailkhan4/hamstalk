"use client"

import type { Preferences } from "@/features/onboarding/options"

import type { TrackIds } from "@/content/courses/tracks"
import { ReminderSettings } from "@/features/reminders/components/reminder-settings"

import type { SettingsResult } from "./actions"
import { SettingsScreen } from "./settings-screen"

const preferences: Preferences = {
  goal: "work",
  startLevel: "beginner",
  contexts: ["standups", "messaging", "everyday"],
  dailyMinutes: 15,
  reminderEnabled: true,
  reminderTime: "18:00",
  courseId: "de",
  storyId: "office",
  onboardedAt: "2026-10-12T08:00:00Z",
  startedAt: "2026-10-12T08:00:00Z",
  step: "plan",
}

/** Development preview: every action succeeds, or fails with a message when `fail` is set. */
export function SettingsPreview({
  fail,
  choices,
}: {
  fail: boolean
  choices?: readonly TrackIds[]
}) {
  const outcome = async (message?: string): Promise<SettingsResult> =>
    fail
      ? {
          ok: false,
          title: "That wasn’t saved",
          message: "Check your connection and try again. Nothing was changed.",
        }
      : { ok: true, message }

  return (
    <SettingsScreen
      shell={{
        name: "Sam Haddad",
        email: "sam@example.com",
        counts: { phrases: 6, mistakes: 3, due: 6 },
      }}
      preferences={preferences}
      choices={choices}
      exportHref="/icon.svg"
      reminders={
        <ReminderSettings
          setup={{
            ready: true,
            streakSaver: true,
            emailReminders: false,
            push: true,
            email: false,
          }}
          actions={{
            savePush: async () => ({ ok: true }),
            removePush: async () => ({ ok: true }),
            savePrefs: async () => ({ ok: true }),
          }}
        />
      }
      actions={{
        savePreferences: () => outcome(),
        updateProfile: () => outcome("Your name is updated."),
        changePassword: () =>
          outcome("Password updated. Other devices were signed out."),
        resetProgress: () =>
          outcome("Your progress is reset. Start again from Unit 1."),
        deleteAccount: () => outcome(),
        signOut: async () => {},
      }}
    />
  )
}

import { Suspense } from "react"

import { TrackProvider } from "@/content/courses/context"
import { currentTrack } from "@/features/learner/track"
import { loadEconomy } from "@/features/economy/data"
import { EconomyProvider } from "@/features/economy/economy-context"
import { LearnerBeaconSlot } from "@/features/learner/learner-beacon-slot"
import { loadHabit } from "@/features/streaks/data"
import { HabitProvider } from "@/features/streaks/habit-context"

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  // One read per navigation for the shell's streak and stash badges; pages that show more reuse it.
  const [habit, economy, track] = await Promise.all([
    loadHabit(),
    loadEconomy(),
    currentTrack(),
  ])
  return (
    <TrackProvider courseId={track.course.id} storyId={track.story.id}>
      <HabitProvider habit={habit}>
        <EconomyProvider economy={economy}>
          {children}
          <Suspense fallback={null}>
            <LearnerBeaconSlot />
          </Suspense>
        </EconomyProvider>
      </HabitProvider>
    </TrackProvider>
  )
}

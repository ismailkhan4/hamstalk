import { Suspense } from "react"

import { TrackProvider } from "@/content/courses/context"
import { LearnerBeaconSlot } from "@/features/learner/learner-beacon-slot"
import { currentTrack } from "@/features/learner/track"

export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const track = await currentTrack()
  return (
    <TrackProvider courseId={track.course.id} storyId={track.story.id}>
      {children}
      <Suspense fallback={null}>
        <LearnerBeaconSlot />
      </Suspense>
    </TrackProvider>
  )
}

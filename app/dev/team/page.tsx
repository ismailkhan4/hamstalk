import { notFound } from "next/navigation"

import { TeamView } from "@/features/team/team-view"
import { devPreviewsEnabled } from "@/lib/dev-preview"
import { sampleLearner } from "@/lib/sample-learner"

type Props = { searchParams: Promise<{ course?: string; story?: string }> }

/** Development only: the Team page of any story. `?course=de&story=hospital`. */
export default async function DevTeamPage({ searchParams }: Props) {
  if (!devPreviewsEnabled) notFound()
  const { course, story } = await searchParams
  const learner = sampleLearner(undefined, {
    courseId: course,
    storyId: story,
  })
  return (
    <TeamView
      name={learner.name}
      email={learner.email}
      track={learner.track}
      startedAt={learner.preferences.startedAt}
      progress={[]}
      completedStandups={[]}
    />
  )
}

import { notFound } from "next/navigation"

import { trackChoices } from "@/content/courses/tracks"
import { OnboardingFlow } from "@/features/onboarding/components/onboarding-flow"
import { ONBOARDING_STEPS } from "@/features/onboarding/options"
import { devPreviewsEnabled } from "@/lib/dev-preview"
import { sampleLearner } from "@/lib/sample-learner"

type Props = {
  searchParams: Promise<{
    step?: string
    start?: string
    course?: string
    story?: string
    choices?: string
  }>
}

/**
 * Development only: one onboarding step for a sample learner. `?step=course&course=fr`, or
 * `&choices=open` for what the live site offers. Continue needs an account, so it doesn't save here.
 */
export default async function DevOnboardingPage({ searchParams }: Props) {
  if (!devPreviewsEnabled) notFound()
  const params = await searchParams
  const step = ONBOARDING_STEPS.find((value) => value === params.step)
  const learner = sampleLearner(params.start, {
    courseId: params.course,
    storyId: params.story,
  })
  return (
    <OnboardingFlow
      step={step ?? "welcome"}
      initial={learner.preferences}
      fullName={learner.name}
      firstName={learner.firstName}
      choices={trackChoices(params.choices !== "open").map(
        ({ course, story }) => ({ courseId: course.id, storyId: story.id })
      )}
    />
  )
}

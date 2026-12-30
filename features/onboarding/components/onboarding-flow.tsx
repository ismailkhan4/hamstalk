"use client"

import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import { Alert } from "@/components/feedback/alert"
import { CourseProvider } from "@/content/courses/context"
import { trackFor, type TrackIds } from "@/content/courses/tracks"
import { TeamBadge } from "@/components/learning/team-badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { finishOnboardingAction, saveOnboardingStepAction } from "../actions"
import { firstMission } from "../plan"
import {
  contextsSummary,
  learningWords,
  missingAnswer,
  onboardingSteps,
  type OnboardingStep,
  type Preferences,
} from "../options"
import { CoursePicker } from "./course-picker"
import { StepHeading } from "./step-heading"
import { ContextStep } from "./context-step"
import { DailyStep } from "./daily-step"
import { GoalStep } from "./goal-step"
import { LevelStep } from "./level-step"
import { OnboardingHeader } from "./onboarding-header"
import { PlanStep } from "./plan-setup"
import { WelcomeStep } from "./welcome-step"

const helpText: Record<OnboardingStep, string> = {
  welcome: "About 2 minutes. You can change every answer later.",
  course: "You can switch any time.",
  goal: "You can change this later.",
  level: "You can change this later.",
  context: "Choose as many as you like.",
  daily: "You can change this any time.",
  plan: "",
}

const continueLabel: Record<OnboardingStep, string> = {
  welcome: "Let’s get started",
  course: "Continue",
  goal: "Continue",
  level: "Continue",
  context: "Continue",
  daily: "See my plan",
  plan: "Start my first mission",
}

type OnboardingFlowProps = {
  step: OnboardingStep
  initial: Preferences
  fullName: string
  firstName: string
  /** What this learner can choose from; with one, the step is left out. */
  choices: readonly TrackIds[]
}

export function OnboardingFlow({
  step,
  initial,
  fullName,
  firstName,
  choices,
}: OnboardingFlowProps) {
  const router = useRouter()
  const [preferences, setPreferences] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const track = trackFor(preferences, true)
  const words = learningWords(track.course, track.story)
  const steps = onboardingSteps(choices.length)
  const index = steps.indexOf(step)
  const need = missingAnswer(step, preferences)
  const isPlan = step === "plan"
  const mission = isPlan
    ? firstMission(track, preferences.startLevel ?? "beginner")
    : null

  function update(patch: Partial<Preferences>) {
    setPreferences((current) => ({ ...current, ...patch }))
    setError(null)
  }

  function goTo(target: OnboardingStep) {
    router.push(`/onboarding/${target}`)
  }

  function onContinue() {
    if (need || pending) return
    startTransition(async () => {
      if (isPlan) {
        const result = await finishOnboardingAction()
        if (!result.ok) setError(result.message)
        return
      }
      const next = steps[index + 1] ?? "plan"
      const result = await saveOnboardingStepAction({
        step: next,
        patch: {
          goal: preferences.goal,
          startLevel: preferences.startLevel,
          contexts: preferences.contexts,
          dailyMinutes: preferences.dailyMinutes,
          reminderEnabled: preferences.reminderEnabled,
          reminderTime: preferences.reminderTime,
          // Only when there is something to choose.
          ...(choices.length > 1 && {
            courseId: preferences.courseId,
            storyId: preferences.storyId,
          }),
        },
      })
      if (result.ok) goTo(next)
      else setError(result.message)
    })
  }

  const badgeRows = [
    ...(choices.length > 1
      ? [
          {
            label: "Learning",
            value: `${track.course.language} · ${track.story.name}`,
          },
        ]
      : []),
    {
      label: "Goal",
      value: preferences.goal ? words.goals[preferences.goal].short : null,
    },
    {
      label: "Starting level",
      value: preferences.startLevel
        ? words.levels[preferences.startLevel].short
        : null,
    },
    {
      label: "Practising",
      value: contextsSummary(preferences.contexts, words),
    },
    {
      label: "Daily",
      value: preferences.dailyMinutes
        ? `${preferences.dailyMinutes} min a day`
        : null,
    },
  ]

  return (
    <CourseProvider course={track.course} story={track.story}>
      <div className="flex min-h-svh flex-col bg-background">
        <OnboardingHeader step={step} steps={steps} />
        <main
          id="main"
          className="mx-auto grid w-full max-w-(--content-max) flex-1 gap-12 px-[clamp(20px,4vw,48px)] pt-10 pb-32 xl:grid-cols-[minmax(0,1fr)_310px] xl:gap-[88px]"
        >
          <div className="max-w-[680px] min-w-0">
            {error && (
              <Alert tone="error" title="Not saved yet" className="mb-6">
                {error}
              </Alert>
            )}
            {step === "welcome" && (
              <WelcomeStep firstName={firstName} fullName={fullName} />
            )}
            {step === "course" && (
              <>
                <StepHeading
                  title="What would you like to learn?"
                  lede="Pick a language and the place your lessons are set in. The people you meet and the words you learn first come from there."
                />
                <div className="mt-8">
                  <CoursePicker
                    name="onboarding"
                    value={preferences}
                    choices={choices}
                    onChange={({ courseId, storyId }) =>
                      update({
                        courseId,
                        storyId,
                        // A level belongs to a language, so a new language asks again.
                        ...(courseId !== preferences.courseId && {
                          startLevel: null,
                        }),
                      })
                    }
                  />
                </div>
              </>
            )}
            {step === "goal" && (
              <GoalStep
                value={preferences.goal}
                onChange={(goal) => update({ goal })}
              />
            )}
            {step === "level" && (
              <LevelStep
                track={track}
                value={preferences.startLevel}
                firstName={firstName}
                onChange={(startLevel) => update({ startLevel })}
              />
            )}
            {step === "context" && (
              <ContextStep
                value={preferences.contexts}
                onChange={(contexts) => update({ contexts })}
              />
            )}
            {step === "daily" && (
              <DailyStep
                minutes={preferences.dailyMinutes}
                reminderEnabled={preferences.reminderEnabled}
                reminderTime={preferences.reminderTime}
                onMinutes={(dailyMinutes) => update({ dailyMinutes })}
                onReminder={(reminderEnabled, reminderTime) =>
                  update({ reminderEnabled, reminderTime })
                }
              />
            )}
            {step === "plan" && (
              <PlanStep
                track={track}
                preferences={preferences}
                firstName={firstName}
              />
            )}
          </div>
          <aside className="hidden xl:sticky xl:top-28 xl:flex xl:flex-col xl:gap-3.5 xl:self-start">
            <p className="max-w-[30ch] text-[0.8438rem] text-muted-foreground">
              {isPlan
                ? "Your badge is complete. You can edit it any time from your profile."
                : "Your team badge fills in as you answer."}
            </p>
            <TeamBadge
              name={fullName}
              rows={badgeRows}
              footer={
                isPlan
                  ? { text: "Ready for day one", ready: true }
                  : { text: "Your answers appear here" }
              }
            />
          </aside>
        </main>

        <footer className="fixed inset-x-0 bottom-0 z-(--z-sticky) border-t border-border-subtle bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-(--content-max) items-center gap-4 px-[clamp(20px,4vw,48px)] py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {index > 0 && (
              <Button
                variant="ghost"
                size="lg"
                iconLeft={<ArrowLeft />}
                onClick={() => goTo(steps[index - 1] ?? "welcome")}
              >
                Back
              </Button>
            )}
            <p
              id="step-help"
              aria-live="polite"
              className={cn(
                "min-w-0 flex-1 text-[0.8125rem] leading-snug text-muted-foreground sm:text-sm",
                need && "text-secondary-text"
              )}
            >
              {need ??
                (isPlan
                  ? mission
                    ? `Your first mission takes about ${mission.minutes} minutes.`
                    : "You can change all of this in Settings."
                  : helpText[step])}
            </p>
            <Button
              size="lg"
              className="ml-auto"
              disabled={Boolean(need)}
              aria-describedby="step-help"
              loading={pending}
              onClick={onContinue}
            >
              {isPlan && !mission ? "Go to my Home" : continueLabel[step]}
            </Button>
          </div>
        </footer>
      </div>
    </CourseProvider>
  )
}

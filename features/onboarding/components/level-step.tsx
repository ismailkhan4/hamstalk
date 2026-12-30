import { Compass, Info, Sparkles } from "lucide-react"
import Link from "next/link"

import { ChoiceRow } from "@/components/forms/choice-row"
import { TargetText } from "@/components/learning/target-text"
import type { Track } from "@/content/courses/tracks"
import { hasPlacement } from "@/features/placement/questions"
import { cn } from "@/lib/utils"

import { LEVELS, type StartLevel } from "../options"
import { levelNote } from "../plan"
import { useLearningWords } from "../use-learning-words"
import { StepHeading } from "./step-heading"

const codeStyles: Record<StartLevel, string> = {
  beginner: "bg-reward-subtle text-reward-text",
  a1: "bg-level-a1-subtle text-level-a1",
  a2: "bg-level-a2-subtle text-level-a2",
  b1: "bg-level-b1-subtle text-level-b1",
  b2: "bg-level-b2-subtle text-level-b2",
}

type LevelStepProps = {
  track: Track
  value: StartLevel | null
  firstName: string
  onChange: (level: StartLevel) => void
}

export function LevelStep({
  track,
  value,
  firstName,
  onChange,
}: LevelStepProps) {
  const words = useLearningWords()
  return (
    <>
      <StepHeading
        title="Where are you starting from?"
        lede="Choose what sounds most like you today. There’s no wrong answer."
      />
      <fieldset className="mt-8">
        <legend className="sr-only">Your {track.course.language} today</legend>
        <div className="relative flex flex-col gap-3 pl-7">
          <span
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-[7px] w-0.5 bg-border"
          />
          {LEVELS.map((level) => (
            <div key={level} className="relative">
              <i
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 -left-[26px] size-3 -translate-y-1/2 rounded-full border-2 border-input bg-background",
                  value === level && "border-spark bg-spark"
                )}
              />
              <ChoiceRow
                type="radio"
                name="level"
                value={level}
                checked={value === level}
                onChange={() => onChange(level)}
                title={words.levels[level].title}
                description={words.levels[level].text}
                leading={
                  <span
                    className={cn(
                      "grid h-9 w-12 shrink-0 place-items-center rounded-md text-[0.8125rem] font-bold",
                      codeStyles[level]
                    )}
                  >
                    {words.levels[level].code}
                  </span>
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
      {value && (
        <p
          role="status"
          className="mt-5 flex gap-3 rounded-xl border border-border bg-card p-4 text-[0.9375rem]"
        >
          <Sparkles
            aria-hidden="true"
            className="mt-0.5 size-[18px] shrink-0 text-primary-text"
          />
          <span>
            {levelNote(track, value)}
            {value === "beginner" && track.course.id === "de" && (
              <>
                {" "}
                <TargetText className="text-[1.0625rem]">
                  Ich heiße {firstName}.
                </TargetText>
              </>
            )}
          </span>
        </p>
      )}
      <ul className="mt-5 flex flex-col gap-2 text-sm text-secondary-text">
        <li className="flex gap-2.5">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          This is a starting point, not a test or an official CEFR rating. If
          lessons feel too easy or too hard, you can change it any time.
        </li>
        {hasPlacement(track.course) && (
          <li className="flex gap-2.5">
            <Compass aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Not sure?{" "}
              <Link
                href="/placement"
                className="font-semibold text-primary-text underline underline-offset-[3px]"
              >
                Take the optional 6-minute placement check
              </Link>{" "}
              and we’ll suggest a starting point.
            </span>
          </li>
        )}
      </ul>
    </>
  )
}

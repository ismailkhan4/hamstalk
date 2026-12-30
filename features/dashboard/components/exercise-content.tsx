import { Check } from "lucide-react"

import type { Exercise } from "@/features/lessons/schema"

/** What an exercise says, asks and accepts, to read through. Not the exercise learners play. */

export const EXERCISE_NAME: Record<Exercise["type"], string> = {
  discover: "New words",
  tip: "Tip",
  choice: "Choose the answer",
  match: "Match the pairs",
  build: "Build the sentence",
  translate: "Translate",
  conversation: "Conversation",
  speak: "Say it aloud",
}

type Pair = { target: string; native: string }

function Lines({ lang, lines }: { lang: string; lines: Pair[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
      {lines.map(({ target, native }, index) => (
        <div key={index} className="contents">
          <dt lang={lang} className="font-semibold">
            {target}
          </dt>
          <dd className="text-secondary-text max-sm:-mt-2">{native}</dd>
        </div>
      ))}
    </dl>
  )
}

function Options({
  options,
  lang,
  correct,
  alternatives,
  feedback,
}: {
  options: string[]
  /** Unset when the options are in English. */
  lang?: string
  correct: number
  alternatives: number[]
  feedback: {
    right: string
    alternative: Record<string, string>
    wrong: Record<string, string>
  }
}) {
  return (
    <ul className="flex flex-col gap-2">
      {options.map((option, index) => {
        const right = index === correct
        const accepted = right || alternatives.includes(index)
        const note = right
          ? feedback.right
          : (feedback.alternative[index] ?? feedback.wrong[index])
        return (
          <li key={index} className="flex gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center">
              {accepted ? (
                <Check
                  aria-hidden="true"
                  className="size-4 text-success-text"
                  strokeWidth={3}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-border"
                />
              )}
            </span>
            <span className="min-w-0">
              <span lang={lang} className="font-semibold">
                {option}
              </span>
              {accepted && (
                <span className="text-sm text-success-text">
                  {right ? " · Right answer" : " · Also accepted"}
                </span>
              )}
              {note && (
                <span className="block text-sm text-secondary-text">
                  {note}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Feedback({ right, wrong }: { right: string; wrong: string }) {
  return (
    <p className="text-sm text-secondary-text">
      <b>When right:</b> {right} <b>When wrong:</b> {wrong}
    </p>
  )
}

export function ExerciseContent({
  exercise,
  lang,
}: {
  exercise: Exercise
  lang: string
}) {
  switch (exercise.type) {
    case "discover":
      return <Lines lang={lang} lines={exercise.lines} />
    case "tip":
      return (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {exercise.columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="border-b border-border py-1.5 pr-4 font-semibold text-secondary-text"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {exercise.rows.map((row, index) => (
                  <tr key={index}>
                    {row.map((cell, at) => (
                      <td
                        key={at}
                        className="border-b border-border-subtle py-1.5 pr-4"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Lines lang={lang} lines={exercise.examples} />
          <p className="text-sm text-secondary-text">{exercise.note}</p>
        </>
      )
    case "choice":
      return (
        <>
          {exercise.listening && (
            <p>
              <span className="text-sm text-secondary-text">They hear: </span>
              <span lang={lang} className="font-semibold">
                {exercise.listening.clip}
              </span>{" "}
              <span className="text-secondary-text">
                ({exercise.listening.translation})
              </span>
            </p>
          )}
          {exercise.fill && (
            <p lang={lang} className="font-semibold">
              {exercise.fill.before}
              <span aria-hidden="true"> ____ </span>
              <span className="sr-only"> blank </span>
              {exercise.fill.after}
            </p>
          )}
          <Options
            options={exercise.options}
            lang={exercise.optionsLanguage === "target" ? lang : undefined}
            correct={exercise.correct}
            alternatives={exercise.alternatives}
            feedback={exercise.feedback}
          />
        </>
      )
    case "match":
      return (
        <>
          <Lines
            lang={lang}
            lines={exercise.pairs.map(({ phrase, meaning }) => ({
              target: phrase,
              native: meaning,
            }))}
          />
          <p className="text-sm text-secondary-text">{exercise.explanation}</p>
        </>
      )
    case "build":
      return (
        <>
          <p>
            <span className="text-sm text-secondary-text">Answer: </span>
            <span lang={lang} className="font-semibold">
              {exercise.answer.map((tile) => exercise.tiles[tile]).join(" ")}
            </span>
          </p>
          <p className="text-sm text-secondary-text">
            Tiles: <span lang={lang}>{exercise.tiles.join(" · ")}</span>
          </p>
          <Feedback {...exercise.feedback} />
        </>
      )
    case "translate":
      return (
        <>
          <p className="font-semibold">{exercise.source}</p>
          <p>
            <span className="text-sm text-secondary-text">Accepted: </span>
            <span lang={lang} className="font-semibold">
              {exercise.accept.join(" · ")}
            </span>
          </p>
          <Feedback {...exercise.feedback} />
        </>
      )
    case "speak":
      return (
        <>
          <Lines lang={lang} lines={[exercise]} />
          {exercise.accept.length > 0 && (
            <p className="text-sm text-secondary-text">
              Also accepted:{" "}
              <span lang={lang}>{exercise.accept.join(" · ")}</span>
            </p>
          )}
          <Feedback {...exercise.feedback} />
        </>
      )
    case "conversation":
      return (
        <>
          <ol className="flex flex-col gap-5">
            {exercise.turns.map((turn, index) => (
              <li key={index} className="flex flex-col gap-2">
                <p>
                  <span className="text-sm text-secondary-text">
                    {turn.speaker.label}:{" "}
                  </span>
                  <span lang={lang} className="font-semibold">
                    {turn.line}
                  </span>{" "}
                  <span className="text-secondary-text">
                    ({turn.translation})
                  </span>
                </p>
                <p className="text-sm">{turn.task}</p>
                <Options
                  options={turn.options.map(({ target }) => target)}
                  lang={lang}
                  correct={turn.correct}
                  alternatives={turn.alternatives}
                  feedback={turn.feedback}
                />
              </li>
            ))}
          </ol>
          <Lines lang={lang} lines={[exercise.closing]} />
        </>
      )
  }
}

"use client"

import { ChoiceRow } from "@/components/forms/choice-row"
import { COURSES } from "@/content/courses"
import type { TrackIds } from "@/content/courses/tracks"

/**
 * Language first, then the story its lessons are set in. Picking a language takes its first story,
 * so there is always a complete choice. `name` keeps two pickers on one page apart.
 */
export function CoursePicker({
  name,
  value,
  choices,
  onChange,
}: {
  name: string
  value: TrackIds
  choices: readonly TrackIds[]
  onChange: (value: TrackIds) => void
}) {
  const courseIds = [...new Set(choices.map(({ courseId }) => courseId))]
  const stories = choices
    .filter(({ courseId }) => courseId === value.courseId)
    .flatMap(({ courseId, storyId }) => {
      const story = COURSES[courseId]?.stories.find(({ id }) => id === storyId)
      return story ? [{ ids: { courseId, storyId }, story }] : []
    })

  return (
    <div className="flex flex-col gap-7">
      <fieldset>
        <legend className="text-sm font-semibold">Language</legend>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
          {courseIds.map((courseId) => {
            const course = COURSES[courseId]
            const first = choices.find((choice) => choice.courseId === courseId)
            if (!course || !first) return null
            return (
              <ChoiceRow
                key={courseId}
                type="radio"
                name={`${name}-language`}
                value={courseId}
                checked={value.courseId === courseId}
                onChange={() => onChange(first)}
                title={course.language}
                description={course.endonym}
              />
            )
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">
          Where your lessons take place
        </legend>
        <div className="mt-2.5 flex flex-col gap-3">
          {stories.map(({ ids, story }) => (
            <ChoiceRow
              key={ids.storyId}
              type="radio"
              name={`${name}-story`}
              value={ids.storyId}
              checked={value.storyId === ids.storyId}
              onChange={() => onChange(ids)}
              title={story.name}
              description={story.text}
            />
          ))}
        </div>
      </fieldset>
    </div>
  )
}

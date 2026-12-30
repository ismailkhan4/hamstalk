import { useCourse, useStory } from "@/content/courses/context"
import { Avatar } from "@/components/learning/avatar"
import { initialsFor } from "@/components/learning/team-badge"

const steps = [
  "Your goal",
  "Your starting level",
  "Where you’ll use it",
  "Your daily time",
  "Your first missions",
]

export function WelcomeStep({
  firstName,
  fullName,
}: {
  firstName: string
  fullName: string
}) {
  const course = useCourse()
  const story = useStory()
  return (
    <>
      <h1
        lang={course.lang}
        className="font-voice text-[clamp(44px,5.6vw,72px)] leading-[1.02] tracking-[-0.022em]"
      >
        {course.phrases.welcome}
      </h1>
      <p className="mt-4 max-w-[56ch] text-body-lg text-secondary-text">
        You’re joining Hamstalk. Let’s set up your {course.language}-learning
        journey so your first mission fits your goals.
      </p>
      <ol
        aria-label={`Your team at ${story.world.company}`}
        className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4"
      >
        {story.cast.slice(0, 3).map((member) => (
          <li key={member.id}>
            <Avatar person={member.id} initials={member.initials} size="xl" />
            <p className="mt-3 text-[0.9375rem] font-semibold">
              {member.fullName ?? member.name}
            </p>
            <p className="text-sm text-muted-foreground">{member.role}</p>
          </li>
        ))}
        <li>
          <Avatar
            person="me"
            initials={initialsFor(fullName) || "?"}
            size="xl"
            className="shadow-[0_0_0_3px_var(--background),0_0_0_5px_var(--spark)]"
          />
          <p className="mt-3 text-[0.9375rem] font-semibold text-spark-text">
            {firstName} (you)
          </p>
          <p className="text-sm text-muted-foreground">{story.you}</p>
        </li>
      </ol>
      <ol className="mt-10 grid gap-4 border-t border-border pt-5 sm:grid-cols-5">
        {steps.map((step, i) => (
          <li key={step} className="text-sm">
            <span className="block text-xs font-semibold text-muted-foreground">
              {i + 1}
            </span>
            <span
              className={
                i === 4
                  ? "font-semibold text-primary-text"
                  : "text-secondary-text"
              }
            >
              {step}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}

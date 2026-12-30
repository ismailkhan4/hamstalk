"use client"

import { useCourse } from "@/content/courses/context"
import { cn } from "@/lib/utils"

type TargetTextProps = React.HTMLAttributes<HTMLElement> & {
  as?: "span" | "p" | "div"
}

/** Text in the language the learner is learning, marked for screen readers and set in its face. */
function TargetText({
  as: Tag = "span",
  className,
  ...props
}: TargetTextProps) {
  const { lang } = useCourse()
  return <Tag lang={lang} className={cn("font-voice", className)} {...props} />
}

export { TargetText }

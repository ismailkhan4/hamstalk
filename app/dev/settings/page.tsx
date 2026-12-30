import { notFound } from "next/navigation"

import { trackChoices } from "@/content/courses/tracks"
import { SettingsPreview } from "@/features/settings/settings-preview"
import { devPreviewsEnabled } from "@/lib/dev-preview"

type Props = { searchParams: Promise<{ fail?: string; choices?: string }> }

/** Development only: Settings with stand-in actions, including reminders. `?fail=1` fails saves;
 * `?choices=1` offers every language and story. */
export default async function DevSettingsPage({ searchParams }: Props) {
  if (!devPreviewsEnabled) notFound()
  const { fail, choices } = await searchParams
  return (
    <SettingsPreview
      fail={fail === "1"}
      choices={
        choices === "1"
          ? trackChoices(true).map(({ course, story }) => ({
              courseId: course.id,
              storyId: story.id,
            }))
          : undefined
      }
    />
  )
}

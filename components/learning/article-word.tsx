"use client"

import { useCourse } from "@/content/courses/context"
import { cn } from "@/lib/utils"

/** One of the course's articles, e.g. "der" or "l’". */
type Article = string

const genderStyles = {
  m: { className: "text-article-der", label: "masculine" },
  f: { className: "text-article-die", label: "feminine" },
  n: { className: "text-article-das", label: "neuter" },
}

type ArticleWordProps = {
  article: Article
  word: string
  plural?: boolean
  showGender?: boolean
  className?: string
}

function ArticleWord({
  article,
  word,
  plural = false,
  showGender = false,
  className,
}: ArticleWordProps) {
  const course = useCourse()
  const gender = course.articles.find(({ text }) => text === article)?.gender
  const style = gender ? genderStyles[gender] : null
  // l’équipe: an article that ends in an apostrophe joins its word.
  const gap = /['’]$/.test(article) ? "" : " "
  return (
    <span className={cn("font-voice", className)}>
      <span lang={course.lang}>
        <b className={cn("font-semibold", style?.className)}>{article}</b>
        {gap}
        {word}
      </span>
      {showGender && style && (
        <sub className="ml-0.5 font-sans text-[0.6em] font-semibold text-muted-foreground">
          <span aria-hidden="true">{plural ? "pl" : gender}</span>
          <span className="sr-only">
            {plural ? ", plural" : `, ${style.label}`}
          </span>
        </sub>
      )}
    </span>
  )
}

export { ArticleWord }
export type { Article }

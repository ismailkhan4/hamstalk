/**
 * What a course is: the language it teaches, and every bit of that language the shared screens
 * need. Lesson content lives beside the course's config in content/courses/<id>/; the interface
 * itself stays in the learner's language (English for now).
 *
 * Ids: a course's lessons and units are globally unique. Every new course prefixes them with its
 * id (`it-a1-u1-l1`). German, the first course, keeps its original unprefixed ids (`a1-u1-l1`);
 * `courseOf()` in ./index.ts tells them apart.
 */
/** A character: `id` matches the speakers in lessons. */
export type Character = {
  id: string
  name: string
  initials: string
  role: string
  /** Shown where there is room, e.g. "Lena Fischer"; left out, `name`. */
  fullName?: string
  /** A line about them for the Team page; left out, `role`. */
  note?: string
}

/** How one onboarding answer reads. `%L` is the language and `%C` the country. */
export type AnswerWording = { title: string; text: string; short: string }

/**
 * The setting lessons take place in. One course can have several (an office, a hospital ward): the
 * language is the same, the people and places differ. Character ids are unique within a course.
 */
export type Story = {
  id: string
  name: string
  /** One line for learners choosing between stories. */
  text: string
  world: { company: string; city: string }
  /** What the place is and who is there, for Home and the Team page. */
  about: string
  /** The learner's own job in the story, e.g. "Frontend, from today". */
  you: string
  cast: readonly Character[]
  /** Onboarding answers that read differently here, by goal or situation id. */
  wording?: {
    goals?: Readonly<Record<string, AnswerWording & { focus: string }>>
    contexts?: Readonly<Record<string, AnswerWording>>
  }
}

/** An article that can stand before a word. Gender sets its colour; null when it doesn't show it. */
export type CourseArticle = { text: string; gender: "m" | "f" | "n" | null }

export type Course = {
  /** ISO 639-1 code, also the id prefix for this course's lessons (except German, see above). */
  id: string
  /** The language's name in English, e.g. "German". */
  language: string
  /** The language's name in itself, e.g. "Deutsch". */
  endonym: string
  /** BCP 47 tag for `lang` attributes on target-language text. */
  lang: string
  /** Where learners use it, e.g. "Germany". */
  country: string
  /** Locale for speech voices, sorting and case-folding. */
  locale: string
  /** Target-language phrases the shared screens use. */
  phrases: {
    /** Titles for a right answer, rotated so they don't repeat. */
    right: readonly string[]
    /** Combo cheers by length; from 10, every fifth uses `comboBig`. */
    combo: Readonly<Record<3 | 5 | 7, string>>
    comboBig: string
    /** Streak milestones; others fall back to `milestoneOther`. */
    milestones: Readonly<Record<number, string>>
    milestoneOther: string
    lessonDone: string
    reviewDone: string
    /** `%U` is the unit's number. */
    unitDone: string
    /** `%N` is the learner's first name. */
    greeting: string
    /** The first screen after sign-up, e.g. "Willkommen im Team!". */
    welcome: string
    /** Under the learner's name on their badge, for everyone, e.g. "Neu im Team". */
    newToTeam: string
    /** Greetings without a name: any time, until 11, until 18, and later. */
    hello: string
    morning: string
    day: string
    evening: string
    /** Praise for a lesson without mistakes, e.g. "Perfekt!". */
    perfect: string
    /** A filler word learners say when unsure, e.g. "äh". */
    filler: string
    /** The "you are here" sign on the path's line map. */
    youAreHere: string
    /** A level's last stop on the line map, e.g. "Endstation". */
    terminus: string
    /** An unbuilt stretch of the line, e.g. "Baustelle" (construction site). */
    underConstruction: string
    /** The daily quests card, e.g. "Tagesplan" (plan for the day). */
    dailyPlan: string
    /** The shop where nuts are spent, e.g. "Vorrat" (Hamsti's store cupboard). */
    stash: string
    /** Lives, shown as a battery, e.g. "Akku". */
    akku: string
    /** Out of lives, e.g. "Akku leer". */
    akkuEmpty: string
    /** The weekly league, e.g. "Liga". */
    league: string
    /** Ten league divisions, lowest first, e.g. "Kreisliga" … "Bundesliga". */
    divisions: readonly string[]
    /** Week results: moved up, stayed, moved down. */
    promoted: string
    stayed: string
    relegated: string
    /** The end of the league week, e.g. "Abpfiff" (final whistle). */
    finalWhistle: string
  }
  /** Empty for a language without articles. */
  articles: readonly CourseArticle[]
  /**
   * The settings its lessons can take place in. The first is the default, and its characters pace
   * league tables while there are few learners: their ids match leagues.sql (league_table).
   */
  stories: readonly [Story, ...Story[]]
  /**
   * ElevenLabs voice ids, one per character (keys match the avatars) plus a narrator for words and
   * prompts. Not secret. An empty id falls back to the narrator; with no narrator the app uses the
   * browser's voice.
   */
  voices: Readonly<Record<string, string>>
}

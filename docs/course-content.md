# Course content in the database

The dashboard will manage courses in these tables (`supabase/migrations/course_content.sql`):

| Table                           | Holds                                                           |
| ------------------------------- | --------------------------------------------------------------- |
| `courses`                       | A language: names, phrases, story world, voices; hidden or open |
| `course_levels`, `course_units` | The course map, in order                                        |
| `course_lessons`                | Lessons on the map, and which version is live                   |
| `lesson_versions`               | Every version of every lesson, complete                         |
| `live_lessons` (view)           | The version learners get                                        |

**Status: built and tested on a throwaway database, not applied to the live one.** The app still
reads lessons as before until `LESSON_SOURCE=content` is set.

## Rules the database enforces

- **Permanent exercise numbers.** A saved mistake points at `<lesson>:<number>`. The numbers of the
  existing lessons equal their positions, so mistakes already saved stay right. A new exercise gets
  the lesson's `next_exercise_key`; numbers are never reused.
- **Released versions never change.** Editing makes a new version. Undo points the lesson at an old one.
- **Learners read only released versions of open courses.** Nobody writes through the API yet: that
  comes with the dashboard's sign-in.

## Commands

```bash
bun run content:check    # validate, no database
bun run content:sql --out course.sql   # the import, for Supabase's SQL editor
bun run content:import   # apply with psql, then compare
bun run content:verify   # compare only
```

`import` and `verify` need `SUPABASE_DB_URL`; see [Credentials](exercise-pool.md#credentials).
Importing twice changes nothing. An import never replaces a lesson edited in the dashboard, but it
**does** reset course settings, unit titles and the order of the map to what the code says. Stop
importing once the map is edited in the dashboard.

`supabase/tests/course_content.sql` checks the rules above after an import and rolls back. Use it on
a test database.

## Turning it on

1. Back up the live database.
2. Apply the migration, then import and verify.
3. Set `LESSON_SOURCE=content`. If a lesson can't be read, the copy in code runs and Sentry is told.
4. To go back, remove `LESSON_SOURCE`.

## Languages and stories

A course (`content/courses/types.ts`) holds everything about its language: phrases, articles, voices
and **stories**. A story is a setting with its own places and characters. German has two, an office
and a hospital ward. A unit with a `story` is only for learners who chose it; without one, it's for
everyone.

Lesson screens take the course from the lesson's id (`useCourse()`), so nothing in them is German.
Importing refuses a lesson that uses a character or article its course doesn't have. A new language
also needs its number words in `features/lessons/engine/speech.ts` if learners speak numbers aloud;
without them, digits only match digits. `more_languages.sql` lets review cards keep any article.

Two sample lessons prove it, in the development preview only (`content/courses/samples.ts`):
`/dev/lesson?id=fr-a1-u1-l1` (French) and `/dev/lesson?id=a1-h1-l1` (hospital). **A fluent speaker,
and for the ward a nurse or nursing teacher, must check them before learners see them.**

## Still German and office only

Learners can't choose a course or story yet. Until they can, the course map, home, onboarding,
placement, team, leagues, shop, roleplays, standups, reminders and the unit-complete screen use
`ACTIVE_COURSE` and `TARGET_LANG`, which are German.

## Still reading from code

The course map, home, mistakes, phrasebook, search, practice sessions, standups, roleplays and team
tasks. Lessons must not be edited in the dashboard until these read the database too, or a lesson
and its retry could disagree. Publishing must also update `exercises_pool`, which XP and practice use.

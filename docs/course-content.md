# Course content in the database

The dashboard will manage courses in these tables (`supabase/migrations/course_content.sql`):

| Table                           | Holds                                                           |
| ------------------------------- | --------------------------------------------------------------- |
| `courses`                       | A language: names, phrases, story world, voices; hidden or open |
| `course_levels`, `course_units` | The course map, in order                                        |
| `course_lessons`                | Lessons on the map, and which version is live                   |
| `lesson_versions`               | Every version of every lesson, complete                         |
| `live_lessons` (view)           | The version learners get                                        |

**Status: the tables and the German course are in the new Supabase project.** The app still reads
lessons as before until `LESSON_SOURCE=content` is set.

## Rules the database enforces

- **Permanent exercise numbers.** A saved mistake points at `<lesson>:<number>`. The numbers of the
  existing lessons equal their positions, so mistakes already saved stay right. A new exercise gets
  the lesson's `next_exercise_key`; numbers are never reused.
- **Released versions never change.** Editing makes a new version. Undo points the lesson at an old one.
- **Learners read only released versions of open courses.** Nobody writes through the API yet: that
  comes with the dashboard's two-step sign-in.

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

Two sample lessons prove it (`content/courses/samples.ts`):
`/dev/lesson?id=fr-a1-u1-l1` (French) and `/dev/lesson?id=a1-h1-l1` (hospital). **A fluent speaker,
and for the ward a nurse or nursing teacher, must check them before learners see them.**

## What a learner follows

A learner has one language and one story at a time (`learner_preferences.course_id`, `story_id`;
`supabase/migrations/learner_course.sql`). Together with that story's units they make a **track**
(`content/courses/tracks.ts`). Home, the map, onboarding, team, review, phrasebook, mistakes, search
and progress all show the learner's track. Streak, nuts and league are shared by every language.

- Learners choose in onboarding and in Settings, when there is more than one choice.
- Switching language remembers the starting level of the old one (`learner_courses`, written by a
  database trigger; learners can only read their own rows).
- `OPEN_STORIES` in `tracks.ts` lists what everyone may choose: German in the office. Everything
  else is a sample, offered by the dev server and by a test copy with `HAMSTALK_SAMPLE_COURSES=1`.
  Add a story to `OPEN_STORIES` only after the check described above.
- Without the migration the app keeps working, in German at the office.

Previews: `/dev/onboarding?step=course`, `/dev/settings?choices=1`, and `/dev/home`, `/dev/path` and
`/dev/team` with `?course=fr` or `?course=de&story=hospital`.

Still German at the office: the sign-up pages, the names in the league, the placement check,
standups, roleplays and team tasks. Other tracks hide the last four or say they aren't written yet.

## The dashboard

`/dashboard` shows every course, its map, and each lesson with its versions. It only reads for now.
Editing comes with two-step sign-in and a record of every change.

- Only people in `dashboard_members` (`supabase/migrations/dashboard_access.sql`) can open it;
  everyone else gets "page not found". The database checks again on every read.
- Every page calls `requireMember` first (`features/dashboard/access.ts`).
- The app can't add members. In Supabase's SQL editor:

```sql
insert into public.dashboard_members (user_id, role)
select id, 'editor' from auth.users where email = 'someone@example.com';
```

Preview with the course from the code: `/dev/dashboard`, `?course=de`, `?course=de&lesson=a1-u1-l1`.

## Still reading from code

The course map, home, mistakes, phrasebook, search, practice sessions, standups, roleplays and team
tasks. Lessons must not be edited in the dashboard until these read the database too, or a lesson
and its retry could disagree. Publishing must also update `exercises_pool`, which XP and practice use.

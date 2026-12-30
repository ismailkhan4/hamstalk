/**
 * Writes the files that set up an empty Supabase project, to paste into its SQL editor in order:
 *
 *   bun run db:setup-sql FOLDER
 *
 * 1-tables.sql has every migration, in the order they depend on each other; 2-lessons.sql has the
 * course. Each is one transaction: it works completely or changes nothing. No secrets are included.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { german } from "@/content/courses/de/course"
import { levels } from "@/content/courses/de/curriculum"
import { lessons } from "@/content/courses/de/lessons/registry"
import { buildCourseRecords } from "@/features/content/records"
import { importSql } from "@/features/content/sql"
import { buildPoolRecords } from "@/features/lessons/pool/records"
import { ingestionSql } from "@/features/lessons/pool/sql"

const MIGRATIONS = "supabase/migrations"
/** Dependency order. Add new migrations at the end. */
const ORDER = [
  "onboarding_and_placement",
  "lesson_progress",
  "review_items",
  "standup_completions",
  "account_controls",
  "exercises_pool",
  "learner_timezone",
  "habit_loop",
  "economy",
  "leagues",
  "reminders",
  "friends",
  "adaptive",
  "speaking",
  "ai",
  "audio",
  "more_languages",
  "course_content",
  "learner_course",
  "dashboard_access",
]

const folder = process.argv[2]
if (!folder) throw new Error("Usage: setup-sql.ts FOLDER")

const forgotten = readdirSync(MIGRATIONS)
  .map((file) => file.replace(/\.sql$/, ""))
  .filter((name) => !ORDER.includes(name))
if (forgotten.length > 0)
  throw new Error(`Add to ORDER in setup-sql.ts: ${forgotten.join(", ")}`)

const tables = ORDER.map(
  (name) =>
    `-- ===== ${name}.sql =====\n${readFileSync(join(MIGRATIONS, `${name}.sql`), "utf8").trim()}`
).join("\n\n")

writeFileSync(
  join(folder, "1-tables.sql"),
  `-- Hamstalk setup, part 1 of 2: tables and rules. For an EMPTY Supabase project.
begin;

do $check$
begin
  if to_regclass('public.learner_preferences') is not null then
    raise exception 'This project already has Hamstalk tables. Nothing was changed.';
  end if;
end;
$check$;

${tables}

commit;

select 'Part 1 is done: ' || count(*) || ' tables. Now run part 2.' as result
from pg_tables where schemaname = 'public';
`
)

const pool = buildPoolRecords(lessons)
const course = buildCourseRecords(german, levels, lessons)
if (pool.issues.length + course.issues.length > 0)
  throw new Error("The course is invalid. Run content:check.")
const body = (sql: string) => sql.replace(/^(begin|commit);$/gm, "")

writeFileSync(
  join(folder, "2-lessons.sql"),
  `-- Hamstalk setup, part 2 of 2: the German course. Safe to run again.
begin;
${body(ingestionSql(pool.records))}
${body(importSql(course.records))}
commit;

select 'Part 2 is done: ' ||
  (select count(*) from public.exercises_pool where is_active) || ' exercises, ' ||
  (select count(*) from public.course_lessons where live_version_id is not null) || ' lessons.' as result;
`
)
console.log(`Wrote 1-tables.sql and 2-lessons.sql to ${folder}`)

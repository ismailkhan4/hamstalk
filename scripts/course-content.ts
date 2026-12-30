/**
 * Copies the German course from code into the tables the dashboard manages. Run with Bun:
 *
 *   bun run content:check             validate only, no database
 *   bun run content:sql [--out FILE]  write the import as one SQL transaction
 *   bun run content:import            apply it with psql, then compare
 *   bun run content:verify            compare the database with the course in code
 *
 * import and verify read SUPABASE_DB_URL, handled as in scripts/ingest-curriculum.ts.
 */
import { writeFileSync } from "node:fs"

import { german } from "@/content/courses/de/course"
import { levels } from "@/content/courses/de/curriculum"
import { lessons } from "@/content/courses/de/lessons/registry"
import {
  buildCourseRecords,
  courseDifferences,
  lessonFromRow,
  type CourseRecords,
} from "@/features/content/records"
import { courseQuery, importSql } from "@/features/content/sql"
import { canonicalJson } from "@/features/lessons/pool/records"

import { psql, UsageError } from "./psql"

function validated(): CourseRecords {
  const { records, issues } = buildCourseRecords(german, levels, lessons)
  const written = records.lessons.filter((lesson) => lesson.content).length
  console.error(
    `${german.language}: ${records.levels.length} levels, ${records.units.length} units, ${records.lessons.length} lessons (${written} written)`
  )
  for (const issue of issues) console.error(`  ${issue}`)
  if (issues.length > 0)
    throw new Error("The course is invalid; nothing was written.")
  return records
}

function verify(expected: CourseRecords) {
  const stored = JSON.parse(
    psql(["-c", courseQuery(german.id)])
  ) as CourseRecords
  const differences = courseDifferences(expected, stored)

  // The rows match; now check that the app turns each one back into the exact same lesson.
  let matching = 0
  for (const row of stored.lessons) {
    if (!row.content) continue
    const back = lessonFromRow({ ...row, lesson_id: row.id, version_id: "" })
    const original = lessons.find((lesson) => lesson.id === row.id)
    if (!back.ok) differences.push(back.message)
    else {
      const { exerciseKeys: _keys, ...lesson } = back.lesson
      if (canonicalJson(lesson) === canonicalJson(original)) matching++
      else differences.push(`${row.id}: the app reads it differently`)
    }
  }
  console.error(
    `Lessons identical to the code: ${matching} of ${lessons.length}`
  )
  for (const difference of differences) console.error(`  ${difference}`)
  if (differences.length > 0 || matching !== lessons.length)
    throw new Error("The database does not match the course in code.")
}

const [command, ...args] = process.argv.slice(2)
try {
  if (command === "check") validated()
  else if (command === "sql") {
    const sql = importSql(validated())
    const at = args.indexOf("--out")
    const file = args[at + 1]
    if (at === -1) process.stdout.write(sql)
    else if (file) writeFileSync(file, sql)
    else throw new UsageError("--out needs a file name.")
  } else if (command === "import") {
    const records = validated()
    const line = psql(["-f", "-"], importSql(records)).trim().split("\n").at(-1)
    const result = JSON.parse(line ?? "") as {
      created: number
      unchanged: number
      kept_dashboard: string[]
    }
    console.error(`New lesson versions: ${result.created}`)
    console.error(`Unchanged:           ${result.unchanged}`)
    if (result.kept_dashboard.length > 0)
      console.error(
        `Edited in the dashboard, left alone: ${result.kept_dashboard.join(", ")}`
      )
    verify(records)
  } else if (command === "verify") verify(validated())
  else
    throw new UsageError(
      "Usage: course-content.ts check | sql [--out FILE] | import | verify"
    )
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}

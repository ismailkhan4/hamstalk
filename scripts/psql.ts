/** Runs psql for the import scripts, with the connection from SUPABASE_DB_URL. */
import { spawnSync } from "node:child_process"

export class UsageError extends Error {}

function psqlEnv(): NodeJS.ProcessEnv {
  const raw = process.env.SUPABASE_DB_URL
  if (raw === "")
    throw new UsageError(
      "SUPABASE_DB_URL is set but empty. Run `unset SUPABASE_DB_URL` and set it again; an empty variable also hides --env-file."
    )
  if (!raw)
    throw new UsageError(
      "Set SUPABASE_DB_URL to the Postgres connection string (see docs/exercise-pool.md)."
    )
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new UsageError("SUPABASE_DB_URL is not a valid connection string.")
  }
  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:")
    throw new UsageError("SUPABASE_DB_URL must start with postgresql://.")

  const local = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(
    url.hostname
  )
  return {
    NODE_ENV: process.env.NODE_ENV,
    PATH: process.env.PATH,
    PGHOST: url.hostname.replace(/^\[|\]$/g, ""),
    PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)) || "postgres",
    PGSSLMODE:
      url.searchParams.get("sslmode") ?? (local ? "prefer" : "require"),
    PGAPPNAME: "hamstalk-curriculum-ingest",
    PGCONNECT_TIMEOUT: "15",
  }
}

export function psql(args: string[], input?: string) {
  const result = spawnSync(
    "psql",
    ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", ...args],
    { env: psqlEnv(), input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  )
  if (result.error)
    throw new Error(`Could not run psql: ${result.error.message}`)
  if (result.status !== 0)
    throw new Error(
      `psql failed; nothing was committed.\n${result.stderr.trim()}`
    )
  return result.stdout
}

import "server-only"

import { notFound } from "next/navigation"
import { cache } from "react"

import { isMissingTable } from "@/features/onboarding/data"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"

/**
 * Every dashboard page calls this first. Anyone who isn't a member gets "page not found", so the
 * page doesn't say there is something to see. The database checks again on every read (RLS in
 * dashboard_access.sql); this only decides what to show.
 *
 * False: the table is missing, on a copy someone is still setting up. The live site never says so.
 */
export const requireMember = cache(async (nextPath: string) => {
  const user = await requireUser(nextPath)
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("dashboard_members")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle()
  if (isMissingTable(error)) {
    if (process.env.NODE_ENV === "development") return false
    notFound()
  }
  if (error) throw new Error(`Could not check dashboard access (${error.code})`)
  if (!data) notFound()
  return true
})

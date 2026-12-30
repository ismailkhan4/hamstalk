import { createClient } from "@/lib/supabase/server"

import { LearnerBeacon } from "./learner-beacon"

async function signedInUserId() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    return data?.claims?.sub ?? null
  } catch {
    return null
  }
}

/** The beacon for whoever is signed in, or nothing. Never redirects: the pages do that. */
export async function LearnerBeaconSlot() {
  const userId = await signedInUserId()
  return userId ? <LearnerBeacon userId={userId} /> : null
}

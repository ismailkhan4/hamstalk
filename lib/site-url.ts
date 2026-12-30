import "server-only"

import { headers } from "next/headers"

import { configuredOrigin } from "./site-origin"

/** The origin used in links inside auth emails. Supabase only accepts redirect URLs on its allowlist. */
export async function getSiteUrl() {
  const configured = configuredOrigin()
  if (configured) return configured
  const requestHeaders = await headers()
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000"
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https")
  return `${protocol}://${host}`
}

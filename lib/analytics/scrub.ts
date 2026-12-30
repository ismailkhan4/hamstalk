/**
 * Takes learners' names and email addresses out of anything on its way to PostHog. They turn up in
 * page addresses: /verify-email?email=…, and /u/<handle>, since handles are made from names.
 */
const EMAIL = /[^\s"'<>=&?/:]+(?:@|%40)[^\s"'<>=&?/:]+\.[a-z]{2,}/gi
const PERSONAL_PARAM = /([?&](?:email|name|q)=)[^&#\s"']*/gi
const PROFILE_PATH = /(\/u\/)[^/?#\s"']+/g

export function scrubText(text: string) {
  return text
    .replace(PERSONAL_PARAM, "$1removed")
    .replace(PROFILE_PATH, "$1removed")
    .replace(EMAIL, "removed")
}

/** A copy of a value with every string in it scrubbed, however deep. */
export function scrub<T>(value: T): T {
  if (typeof value === "string") return scrubText(value) as T
  if (Array.isArray(value)) return value.map(scrub) as T
  if (value && Object.getPrototypeOf(value) === Object.prototype)
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, scrub(entry)])
    ) as T
  return value
}

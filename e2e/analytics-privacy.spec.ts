import { expect, test } from "@playwright/test"

import { scrub } from "@/lib/analytics/scrub"

/** PostHog must never receive a learner's name or email address. */

test("names and emails are removed from page addresses, at any depth", () => {
  const cleaned = JSON.stringify(
    scrub({
      $current_url:
        "https://www.hamstalk.com/verify-email?email=sam.haddad%40example.com&x=1",
      nested: [{ $pathname: "/u/sam-1a2b3c" }, "write to sam@example.com"],
      count: 3,
    })
  )
  expect(cleaned).not.toMatch(/sam|haddad|example\.com/i)
  expect(cleaned).toContain("x=1")
  expect(cleaned).toContain('"count":3')
})

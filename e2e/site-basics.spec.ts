import { expect, test } from "@playwright/test"

import { landingPath } from "@/lib/i18n"
import { LEGAL_PATHS } from "@/lib/legal"
import { configuredOrigin, publicOrigin } from "@/lib/site-origin"

/** What search engines, phones and shared links need from the public pages. */

test("a deployed site never calls itself localhost", () => {
  const env = process.env as Record<string, string | undefined>
  const before = { node: env.NODE_ENV, site: env.NEXT_PUBLIC_SITE_URL }
  try {
    env.NODE_ENV = "production"
    env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000"
    expect(configuredOrigin()).toBeNull()
    expect(publicOrigin()).toBe("https://www.hamstalk.com")
    env.NEXT_PUBLIC_SITE_URL = "https://www.hamstalk.com/"
    expect(configuredOrigin()).toBe("https://www.hamstalk.com")
    env.NODE_ENV = "development"
    env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000"
    expect(configuredOrigin()).toBe("http://localhost:3000")
  } finally {
    env.NODE_ENV = before.node
    env.NEXT_PUBLIC_SITE_URL = before.site
  }
})

test("robots.txt points to the sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt")
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/)
})

test("phones can install the app", async ({ page, request }) => {
  await page.goto(landingPath("en", "de"))
  const href = await page
    .locator('link[rel="manifest"]')
    .first()
    .getAttribute("href")
  const manifest = await request.get(href!)
  expect(manifest.ok()).toBe(true)
  for (const icon of (await manifest.json()).icons)
    expect((await request.get(icon.src)).ok(), icon.src).toBe(true)
})

test("a shared link has a picture", async ({ page, request }) => {
  await page.goto(landingPath("de", "de"))
  const content = await page
    .locator('meta[property="og:image"]')
    .first()
    .getAttribute("content")
  const image = await request.get(new URL(content!).pathname)
  expect(image.ok()).toBe(true)
  expect(image.headers()["content-type"]).toBe("image/png")
})

test("the legal pages open from the footer and from sign-up", async ({
  page,
}) => {
  await page.goto(landingPath("en", "de"))
  for (const path of Object.values(LEGAL_PATHS))
    await expect(page.locator(`footer a[href="${path}"]`)).toBeVisible()
  await page.goto("/signup")
  await page.getByRole("link", { name: "privacy policy" }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: "Privacy policy" })
  ).toBeVisible()
  for (const path of [LEGAL_PATHS.terms, LEGAL_PATHS.notice]) {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  }
})

test("links in account emails reach the app", async ({ request }) => {
  // No valid code here, so a working link says it has expired; a missing page would be a 404.
  for (const [query, path] of [
    ["?next=%2Fhome", "/verify-email?expired=1"],
    ["?next=/reset-password", "/forgot-password?expired=1"],
  ]) {
    const link = await request.get(`/auth/confirm${query}`, { maxRedirects: 0 })
    expect(link.status()).toBe(307)
    expect(link.headers()["location"]).toContain(path)
  }
})

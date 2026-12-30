/** The public address. The bare domain redirects here, so this is the one search engines should see. */
export const PRODUCTION_ORIGIN = "https://www.hamstalk.com"

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"])

/**
 * The origin set in NEXT_PUBLIC_SITE_URL, or null when it's missing or can't be right. A deployed
 * site is never on localhost: that value was once copied into the hosting settings from .env.example, and every
 * canonical link and sitemap entry pointed at the reader's own computer.
 */
export function configuredOrigin(): string | null {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "")
    if (process.env.NODE_ENV === "production" && LOCAL_HOSTS.has(url.hostname))
      return null
    return url.origin
  } catch {
    return null
  }
}

/** For canonical links, the sitemap and sharing cards, which need an address without a request. */
export function publicOrigin() {
  return configuredOrigin() ?? PRODUCTION_ORIGIN
}

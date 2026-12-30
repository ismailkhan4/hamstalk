import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache"

/**
 * Pages built ahead of time (landing, legal, offline) are served from the deployment's own files.
 * Nothing in Hamstalk revalidates on a timer, so it needs no cache storage or queue.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
})

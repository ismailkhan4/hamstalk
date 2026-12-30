# Hosting on Cloudflare

Hamstalk runs on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare). The
settings are in `wrangler.jsonc` and `open-next.config.ts`.

**Status, 30 December 2026: a test copy is online, without a database or keys, at
<https://hamstalk.ismaeel-kheshgi.workers.dev>.** The live site is still on Vercel.

| Command              | What it does                                                 |
| -------------------- | ------------------------------------------------------------ |
| `bun run cf:build`   | Builds the site for Cloudflare                               |
| `bun run cf:preview` | Runs that build on this computer, in Cloudflare's own engine |
| `bun run cf:deploy`  | Uploads that build. **This changes the online site**         |

Always run `cf:build` before the other two. Use them rather than `wrangler deploy`: they also copy
the ready-made pages, and without those the sharing pictures fail.

## Settings

**Needed while building.** These become part of the pages, so changing one means building again.
Never put a secret here: anything starting with `NEXT_PUBLIC_` can be read by visitors.

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`: `https://www.hamstalk.com`, or the test address for a test build
- `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`
- `NEXT_PUBLIC_SENTRY_DSN`, and `NEXT_PUBLIC_APP_ENV` (`test` or `production`). `test` also hides
  the copy from search engines
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `SENTRY_AUTH_TOKEN`: secret, only used to upload source maps

**Secrets, needed while running.** Add each with `bunx wrangler secret put NAME`, or in the
Cloudflare dashboard. Never write them in `wrangler.jsonc`.

- `SUPABASE_SECRET_KEY`, `CRON_SECRET`
- `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
- `RESEND_API_KEY`, `REMINDER_FROM_EMAIL`
- `ELEVENLABS_API_KEY`, `ANTHROPIC_API_KEY`

Optional: `HAMSTALK_AI_MODEL`, `LESSON_SOURCE`, `TTS_DAILY_CHAR_BUDGET`, `SPEECH_DAILY_LIMIT`.

Next.js reads `.env.local` during a build, and OpenNext copies the values it finds into the server
bundle in `.open-next/`. Build for the internet from a folder whose `.env.local` holds only the
first list, and never share `.open-next/`.

## Cost

| Plan                  | Limit that matters                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| Free                  | 100,000 requests a day, and **10 ms of processor time per request**. Over that, the visitor sees error 1102 |
| Paid, from $5 a month | 10 million requests and 30 million ms a month included                                                      |

**Measured online on 30 December 2026** with sample learners and no database. In the second, steadier
run (22 recorded requests), in ms:

| Page             | Lowest | Median | Highest |
| ---------------- | ------ | ------ | ------- |
| Landing, privacy | 2      | 3 to 6 | 6       |
| Sign-in          | 14     | 42     | 42      |
| Sign-up          | 11     | 27     | 39      |
| Lesson           | 13     | 41     | 57      |
| Home             | 33     | 82     | 96      |
| Learning path    | 71     | 207    | 207     |

Cloudflare let these through, but every sign-in, sign-up and learner page was over 10 ms, so the free plan isn't
safe for real learners. The samples are small, and real pages also talk to the database.
See [limits](https://developers.cloudflare.com/workers/platform/limits/)
and [pricing](https://developers.cloudflare.com/workers/platform/pricing/).

## Moving, in order

1. **Test address** (done). It is public but hidden from search. Delete it, or restrict it with
   Cloudflare Access, after testing. A brand-new address gives some 404s in its first minute.
2. In Supabase, allow `<test address>/auth/confirm` as a redirect address.
3. **Test by hand:** sign-up email, password reset, a full lesson, recorded speech, speaking, a push
   reminder and an email reminder. None of these has been tried on Cloudflare.
4. **Measure** CPU time in Workers → hamstalk → Metrics, then choose the plan.
5. **Move the domain's DNS** from Hostinger to Cloudflare. The registration can stay at Hostinger.
   Copy every existing record first.
6. Build with the live settings and deploy. Add `www.hamstalk.com` as a custom domain, and redirect
   `hamstalk.com` to it.
7. Point the Supabase reminder job at `https://www.hamstalk.com/api/cron/reminders`. The bare domain
   redirects, and the job may not follow redirects.
8. Remove the test address from Supabase. Keep Vercel for a week as the way back, then close it.

**Going back:** point the `www` record at Vercel again.

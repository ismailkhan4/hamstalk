import type { Metadata } from "next"

import { LegalPage, LegalSection } from "@/components/legal/legal-page"
import { LEGAL_PATHS, OPERATOR } from "@/lib/legal"

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Hamstalk stores about you, why, and how to delete it.",
  alternates: { canonical: LEGAL_PATHS.privacy },
}

/** Every statement here describes what the code does. Change the two together. */
export default function PrivacyPage() {
  const email = <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
  return (
    <LegalPage title="Privacy policy">
      <LegalSection title="Who is responsible">
        <address>
          {OPERATOR.legalName} ({OPERATOR.brand})
          <br />
          {OPERATOR.address}
          <br />
          {email}
        </address>
        <p>
          We work from Pakistan, so your information can also be accessed from
          there.
        </p>
      </LegalSection>
      <LegalSection title="What we store">
        <ul>
          <li>
            <strong>Your account:</strong> name, email address and password. The
            password is stored only in scrambled (hashed) form.
          </li>
          <li>
            <strong>Your learning:</strong> lessons, answers, mistakes, saved
            phrases, reviews, points, streaks, league results, settings and time
            zone.
          </li>
          <li>
            <strong>Friends:</strong> who you follow, and nudges you send.
          </li>
          <li>
            <strong>Reminders,</strong> if you turn them on: the address your
            browser gives us for notifications, and which reminders were sent.
          </li>
        </ul>
        <p>
          We use this to run the course and remember your progress. The legal
          basis is our agreement with you (Art. 6(1)(b) GDPR).
        </p>
      </LegalSection>
      <LegalSection title="What other learners see">
        <p>
          Your display name, which we make from the name you signed up with, and
          your learning activity, such as weekly points, can be shown to other
          learners in the league, on your profile and to friends. They don’t see
          your email address.
        </p>
      </LegalSection>
      <LegalSection title="Speaking exercises">
        <p>
          If you do a speaking exercise, your recording is sent to ElevenLabs,
          which turns it into text. We don’t keep the recording. We only count
          how many were sent, to limit costs. You can use Hamstalk without the
          microphone.
        </p>
      </LegalSection>
      <LegalSection title="Usage statistics">
        <p>
          We use PostHog to see which pages and lessons are used and where
          errors happen. It receives pages opened, clicks, lesson results as
          numbers, technical details of your browser, and your IP address. When
          you are signed in, it also receives your account number, but not your
          name or email address. The data is stored in the United States. Screen
          recording is off, and the text of your answers isn’t sent.
        </p>
        <p>
          PostHog stores an ID in your browser, in a cookie and local storage.
          If your browser sends a “Do Not Track” signal, PostHog in the browser
          records nothing.
        </p>
      </LegalSection>
      <LegalSection title="Error reports">
        <p>
          When something breaks, Sentry receives a technical report with the
          error, the page and the app version. We have switched off the
          collection of cookies, form contents and user details. Reports are
          processed in Germany.
        </p>
      </LegalSection>
      <LegalSection title="Cookies and browser storage">
        <ul>
          <li>
            <strong>Sign-in:</strong> keeps you signed in. Needed for the app to
            work.
          </li>
          <li>
            <strong>Language and course:</strong> remembers what you picked.
          </li>
          <li>
            <strong>App settings:</strong> kept on your device, such as sound
            and appearance.
          </li>
          <li>
            <strong>PostHog:</strong> the statistics ID described above.
          </li>
        </ul>
        <p>There are no advertising cookies.</p>
      </LegalSection>
      <LegalSection title="Companies that process data for us">
        <ul>
          <li>
            <strong>Cloudflare:</strong> hosting and technical logs, including
            IP addresses.
          </li>
          <li>
            <strong>Supabase:</strong> accounts, database and account emails.
          </li>
          <li>
            <strong>PostHog:</strong> usage statistics.
          </li>
          <li>
            <strong>Sentry:</strong> error reports.
          </li>
          <li>
            <strong>ElevenLabs:</strong> speech.
          </li>
        </ul>
        <p>Some of them process data outside the EU, including in the US.</p>
      </LegalSection>
      <LegalSection title="How long we keep it">
        <p>
          We keep your account and learning data until you delete your account.
          You can do that in Settings, and it removes your account and learning
          data from our database. Write to us if you also want the statistics
          linked to your account deleted.
        </p>
      </LegalSection>
      <LegalSection title="Your rights">
        <p>
          You can download your main learning data in Settings. You can also ask
          us for a copy of everything we hold, or ask us to correct, delete or
          restrict it, and you can object to how we use it. Write to {email}; we
          will reply within a month. You can also complain to a data protection
          authority.
        </p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>
          If we change how we handle data, we will update this page and its
          date.
        </p>
      </LegalSection>
    </LegalPage>
  )
}

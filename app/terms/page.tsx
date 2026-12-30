import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage, LegalSection } from "@/components/legal/legal-page"
import { LEGAL_PATHS, OPERATOR } from "@/lib/legal"

export const metadata: Metadata = {
  title: "Terms",
  description: "The rules for using Hamstalk.",
  alternates: { canonical: LEGAL_PATHS.terms },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <LegalSection title="Who you are dealing with">
        <p>
          Hamstalk is run by {OPERATOR.legalName}, working as {OPERATOR.brand}.
          The address is in the{" "}
          <Link href={LEGAL_PATHS.notice}>legal notice</Link>. By creating an
          account you agree to these terms.
        </p>
      </LegalSection>
      <LegalSection title="What Hamstalk is">
        <p>
          Hamstalk is a language course in your browser. It is in early access:
          lessons are still being added, and features may change. It does not
          give official language certificates, and we can’t promise that you
          will reach a certain level.
        </p>
      </LegalSection>
      <LegalSection title="Price">
        <p>
          Hamstalk is free to use today. If we add paid features, you will see
          the price first, and nothing is charged unless you choose to buy.
        </p>
      </LegalSection>
      <LegalSection title="Your account">
        <ul>
          <li>
            Use your own email address and keep your password to yourself.
          </li>
          <li>
            Choose a name you are happy for other learners to see in the league.
          </li>
          <li>
            If you are under 16, ask a parent or guardian before you sign up.
          </li>
          <li>You can delete your account at any time in Settings.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Fair use">
        <p>
          Don’t attack or overload the service, get into other people’s
          accounts, harass other learners, or copy the lessons to publish them
          elsewhere. We may close an account that does.
        </p>
      </LegalSection>
      <LegalSection title="If something goes wrong">
        <p>
          We try to keep Hamstalk working and correct, but it may have mistakes
          or be unavailable at times. Nothing in these terms limits rights you
          have by law as a consumer, or our liability where the law doesn’t
          allow it to be limited.
        </p>
      </LegalSection>
      <LegalSection title="Changes and contact">
        <p>
          If these terms change, we will update this page and its date. Write to{" "}
          <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a> with any
          question.
        </p>
      </LegalSection>
    </LegalPage>
  )
}

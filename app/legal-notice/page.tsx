import type { Metadata } from "next"

import { LegalPage, LegalSection } from "@/components/legal/legal-page"
import { LEGAL_PATHS, OPERATOR } from "@/lib/legal"

export const metadata: Metadata = {
  title: "Legal notice",
  description: "Who is responsible for Hamstalk and how to contact them.",
  alternates: { canonical: LEGAL_PATHS.notice },
}

export default function LegalNoticePage() {
  return (
    <LegalPage title="Legal notice">
      <LegalSection title="Responsible for Hamstalk">
        <address>
          {OPERATOR.legalName}
          <br />
          {OPERATOR.address}
        </address>
        <p>
          Email: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
        </p>
      </LegalSection>
      <LegalSection title="Business status">
        <p>
          Hamstalk is made by {OPERATOR.brand}, the name under which{" "}
          {OPERATOR.legalName} works. It is not a registered company, so it has
          no company registration or VAT number.
        </p>
      </LegalSection>
      <LegalSection title="Responsible for content">
        <p>{OPERATOR.legalName}, at the address above.</p>
      </LegalSection>
    </LegalPage>
  )
}

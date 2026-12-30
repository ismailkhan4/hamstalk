import Link from "next/link"
import type { ReactNode } from "react"

import { Logo } from "@/components/brand/logo"
import { LEGAL_PATHS, LEGAL_UPDATED } from "@/lib/legal"

const LINKS = [
  { href: LEGAL_PATHS.privacy, label: "Privacy" },
  { href: LEGAL_PATHS.terms, label: "Terms" },
  { href: LEGAL_PATHS.notice, label: "Legal notice" },
]

/** The shared frame for the privacy policy, terms and legal notice. Public and static. */
export function LegalPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div lang="en" className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <Link href="/" className="inline-block">
          <Logo />
        </Link>
      </header>
      <main id="main" className="mt-10">
        <h1 className="font-display text-h1 font-bold">{title}</h1>
        <p className="mt-2 text-sm text-secondary-text">
          Last updated: {LEGAL_UPDATED}
        </p>
        {children}
      </main>
      <nav
        aria-label="Legal pages"
        className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t-2 border-border-subtle pt-6"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="font-bold text-secondary-text hover:text-foreground hover:underline hover:underline-offset-4"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}

export function LegalSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="mt-9 flex flex-col gap-3 text-body text-secondary-text [&_a]:font-semibold [&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-[3px] [&_address]:not-italic [&_li]:mt-1.5 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5">
      <h2 className="font-display text-h2 font-bold text-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}

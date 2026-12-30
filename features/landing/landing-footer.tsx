import Link from "next/link"

import { Logo } from "@/components/brand/logo"

import { LEGAL_PATHS } from "@/lib/legal"

import type { LandingProps } from "./landing-page"

export function LandingFooter({ copy }: LandingProps) {
  const links = [
    { href: "#week", label: copy.footer.links.week },
    { href: "#growth", label: copy.footer.links.levels },
    { href: "#buddy", label: copy.footer.links.buddy },
    { href: "#faq", label: copy.footer.links.faq },
    { href: "/signin", label: copy.cta.signIn },
  ]

  // The legal pages are written in English, whatever language this page is in.
  const legal = [
    { href: LEGAL_PATHS.privacy, label: copy.footer.legal.privacy },
    { href: LEGAL_PATHS.terms, label: copy.footer.legal.terms },
    { href: LEGAL_PATHS.notice, label: copy.footer.legal.notice },
  ]

  return (
    <footer className="border-t-2 border-border-subtle">
      <div className="mx-auto flex max-w-280 flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Logo symbolClassName="size-[26px]" />
        <nav
          aria-label={copy.nav.footer}
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          {links.map((link) => (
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
      <ul className="mx-auto flex max-w-280 flex-wrap gap-x-5 gap-y-2 px-4 pb-4 text-sm font-semibold sm:px-6">
        {legal.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              hrefLang="en"
              className="text-secondary-text hover:text-foreground hover:underline hover:underline-offset-4"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto max-w-280 px-4 pb-10 text-sm font-semibold text-muted-foreground sm:px-6">
        © 2026 Hamstalk. {copy.footer.note}
      </p>
    </footer>
  )
}

import { ArrowLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/theme-toggle"

export type Crumb = { label: string; href?: string }

/** The dashboard's frame: where you are, and the way back to the learner app. */
export function DashboardShell({
  crumbs,
  children,
}: {
  crumbs: Crumb[]
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main"
        className="sr-only z-(--z-toast) rounded-md bg-card px-3 py-2 shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="border-b border-border-subtle">
        <div className="mx-auto flex h-16 max-w-(--content-max) items-center gap-3 px-4 sm:px-6">
          <Link href="/dashboard" aria-label="Hamstalk dashboard">
            <Logo symbolClassName="size-[30px]" />
          </Link>
          <span
            aria-hidden="true"
            className="text-sm font-semibold text-muted-foreground max-sm:hidden"
          >
            Dashboard
          </span>
          <Link
            href="/home"
            className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-secondary-text hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Learner app
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main
        id="main"
        className="mx-auto max-w-(--content-max) px-4 pt-6 pb-20 sm:px-6"
      >
        {crumbs.length > 1 && (
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              {crumbs.map(({ label, href }, index) => (
                <li key={label} className="flex items-center gap-1">
                  {index > 0 && (
                    <ChevronRight aria-hidden="true" className="size-3.5" />
                  )}
                  {href ? (
                    <Link
                      href={href}
                      className="py-1 font-semibold text-primary-text hover:underline"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span aria-current="page">{label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
      </main>
    </div>
  )
}

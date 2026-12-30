import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Hamstalk dashboard" },
  robots: { index: false, follow: false },
}

/** Access is checked in every page (requireMember), because layouts don't run again on navigation. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

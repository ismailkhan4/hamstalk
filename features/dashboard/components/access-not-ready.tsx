import { Database } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"

import { DashboardShell } from "./dashboard-shell"

/** Only on a developer's own copy; see requireMember. */
export function AccessNotReady() {
  return (
    <DashboardShell crumbs={[{ label: "Dashboard" }]}>
      <EmptyState
        icon={Database}
        tone="offline"
        title="One database step is missing"
      >
        Run{" "}
        <code className="font-mono text-sm">
          supabase/migrations/dashboard_access.sql
        </code>{" "}
        and add yourself as a member, then reload this page.
      </EmptyState>
    </DashboardShell>
  )
}

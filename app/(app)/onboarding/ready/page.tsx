import { redirect } from "next/navigation"

/** An old address: onboarding now ends in the first lesson. */
export default function ReadyPage() {
  redirect("/home")
}

import { ogCard, OG_SIZE } from "@/lib/og-card"

export const alt = "Hamstalk: learn German, join the team"
export const size = OG_SIZE
export const contentType = "image/png"

export default function Image() {
  return ogCard("Learn German. Join the team.")
}

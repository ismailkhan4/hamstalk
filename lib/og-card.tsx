import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

export const OG_SIZE = { width: 1200, height: 630 }

/** The picture shown when a Hamstalk link is shared. Colours match app/globals.css (Lagune teal). */
export async function ogCard(headline: string) {
  const logo = await readFile(join(process.cwd(), "app/icon.svg"), "base64")
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 80px",
        background: "#042f2c",
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 680 }}>
        <div style={{ fontSize: 40, color: "#2dd4bf" }}>hamstalk</div>
        <div
          style={{
            marginTop: 24,
            fontSize: 80,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
          }}
        >
          {headline}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img tags */}
      <img
        src={`data:image/svg+xml;base64,${logo}`}
        width={300}
        height={300}
        alt=""
      />
    </div>,
    OG_SIZE
  )
}

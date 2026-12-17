import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { seo, site } from "@/lib/content";

// The card shown when the site's link is shared on LinkedIn, WhatsApp, X and so on.
export const alt = `${site.name}, ${seo.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = `data:image/png;base64,${await readFile(join(process.cwd(), "assets/og-portrait.png"), "base64")}`;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f6f5f0",
          color: "#1f1f1e",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 0 0 80px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#8d8c87" }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ff4f0f" }} />
            subhashadhikari.dev
          </div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, marginTop: 28, letterSpacing: -2 }}>
            {site.name}
          </div>
          <div style={{ fontSize: 29, marginTop: 22, color: "#ff4f0f" }}>{seo.jobTitle}</div>
          <div style={{ fontSize: 24, marginTop: 30, color: "#5c5b57" }}>
            NestJS · Spring Boot · PostgreSQL · Next.js
          </div>
        </div>
        <img src={portrait} width={600} height={630} alt="" style={{ filter: "grayscale(1)" }} />
      </div>
    ),
    size,
  );
}

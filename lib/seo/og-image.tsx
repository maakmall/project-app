import { ImageResponse } from "next/og";
import { JOB_TITLE, PERSON_NAME, SITE_URL } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** Social share card (Open Graph / Twitter) in the site's black and white style. */
export function renderOgImage({ title, subtitle }: { title: string; subtitle?: string }) {
  const host = SITE_URL.replace(/^https?:\/\//, "");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0a0a0a",
          backgroundImage: "radial-gradient(circle at 1px 1px, #2a2a2a 1.5px, transparent 0)",
          backgroundSize: "36px 36px",
          color: "#f9f9f9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#a3a3a3" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#22c55e" }} />
          Akmal Dev
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 36, color: "#d4d4d4" }}>{subtitle ?? `${PERSON_NAME} · ${JOB_TITLE}`}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a3a3a3" }}>
          <span>{host}</span>
          <span>Web · Back End · Full Stack</span>
        </div>
      </div>
    ),
    ogSize,
  );
}

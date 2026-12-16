import { ImageResponse } from "next/og";
import { profile, ui } from "@/content/site";
import { isLocale } from "@/lib/i18n";

export const alt = "Matías Moreno";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when the site is shared in a chat or on LinkedIn. */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const role = profile.headline[locale].split("|")[0].trim();
  const pitch = ui[locale].hero.pitch;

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
          background: "#121417",
          color: "#edebe6",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#3dd6c1", letterSpacing: 4 }}>
          <div style={{ width: 40, height: 4, background: "#ffb547" }} />
          {role.toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>Matías Moreno.</div>
          <div style={{ fontSize: 36, color: "#cbc8c1", maxWidth: 900, lineHeight: 1.3 }}>{pitch}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#9c998f" }}>
          <span>mmoreno-portfolio.vercel.app</span>
          <span style={{ color: "#ffb547" }}>React · TypeScript · Next.js · Node.js</span>
        </div>
      </div>
    ),
    size,
  );
}

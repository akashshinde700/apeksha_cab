import { ImageResponse } from "next/og";
import { getPublished } from "@/lib/content";

// The preview card shown when a link to the site is shared on WhatsApp, Facebook, X or in search.
export const alt = "Apeksha Cab Services — 24/7 taxi and cab service in Wagholi, Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { contact } = await getPublished();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #2a0c13 0%, #4a1622 60%, #6b2330 100%)", color: "#fbf7f1", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, letterSpacing: 6, color: "#e6cd85" }}>24 × 7 · WAGHOLI · PUNE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignSelf: "flex-start", background: "#ffc72c", color: "#111", border: "6px solid #111", borderRadius: 22, padding: "10px 34px", fontSize: 40, fontWeight: 900, letterSpacing: 4 }}>MH 12 · APEKSHA</div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 900, lineHeight: 1.02, marginTop: 30 }}>Apeksha Cab Services</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 18, color: "#efe2d2" }}>Airport · Railway · Local · Outstation across Maharashtra</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 34 }}>
          <div style={{ display: "flex" }}>AC Sedan & 7-seater SUV · Verified drivers</div>
          <div style={{ display: "flex", fontWeight: 900, color: "#ffc72c", fontSize: 46 }}>{contact.phoneDisplay}</div>
        </div>
      </div>
    ),
    size,
  );
}

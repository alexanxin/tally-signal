import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// 1200×630 share card for /sigly, rendered once at build time.
export const alt = "Sigly: post-quantum Solana signing with ML-DSA-44 on an ESP32 hardware wallet";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const png = await readFile(join(process.cwd(), "public/sigly-sign-flow.png"));
  const flow = `data:image/png;base64,${png.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "radial-gradient(ellipse 90% 70% at 50% -10%, #0e2a30 0%, #0b0f14 60%)",
          padding: "48px 64px 0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              color: "#4ade80",
              fontSize: 22,
              letterSpacing: 4,
              border: "1px solid rgba(74,222,128,0.35)",
              background: "rgba(74,222,128,0.09)",
              padding: "6px 16px",
            }}
          >
            SIGLY · ML-DSA-44 · SIMD-0759
          </div>
          <div style={{ display: "flex", color: "#78909c", fontSize: 22, letterSpacing: 2 }}>tally.lll.mk/sigly</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 28,
            fontSize: 60,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: -1.5,
            color: "#f0f4f8",
          }}
        >
          <span>Post-quantum Solana signing,</span>
          <span style={{ color: "#4ade80" }}>on a real hardware wallet.</span>
        </div>
        <div style={{ display: "flex", marginTop: 18, fontSize: 26, color: "#b0bec5" }}>
          Signed on an ESP32 in about 60 ms. Finalized on Solana Edgenet.
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={flow}
          width={1072}
          height={364}
          alt=""
          style={{ marginTop: 44, flexShrink: 0, borderRadius: 14, border: "1px solid rgba(255,255,255,0.07)" }}
        />
      </div>
    ),
    size,
  );
}

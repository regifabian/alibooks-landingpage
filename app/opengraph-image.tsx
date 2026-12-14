import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/components/site";

/** Gambar pratinjau saat link website dibagikan. Dipakai juga oleh twitter-image.tsx. */
export const alt = "Ali Books: Temukan buku favoritmu, pesan dari genggaman.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse tidak membaca CSS, font web, atau WebP, jadi warna ditulis
// langsung (sama dengan token di globals.css) dan asetnya disimpan di assets/og.
// Dibaca di luar fungsi supaya gambarnya dibuat sekali saat build.
const dir = join(process.cwd(), "assets/og");
const [font, logo, cover] = await Promise.all([
  readFile(join(dir, "BricolageGrotesque-Bold.ttf")),
  readFile(join(dir, "logo.png")),
  readFile(join(dir, "atomic-habits.jpg")),
]);
const dataUrl = (type: string, data: Buffer) => `data:${type};base64,${data.toString("base64")}`;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 110px 0 80px",
          background: "linear-gradient(135deg, #0f2a18, #1e5a36 50%, #3a8f5b)",
          color: "white",
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 88,
                height: 88,
                marginRight: 22,
                borderRadius: 44,
                background: "#ddefe2",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={dataUrl("image/png", logo)} width={68} height={68} alt="" />
            </div>
            {site.name}
          </div>
          <div style={{ marginTop: 48, fontSize: 70, lineHeight: 1.1, letterSpacing: -1.5 }}>
            Temukan buku favoritmu, pesan dari genggaman.
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dataUrl("image/jpeg", cover)}
          width={300}
          height={450}
          alt=""
          style={{
            borderRadius: 28,
            transform: "rotate(6deg)",
            boxShadow: "0 28px 60px rgba(0, 0, 0, 0.35)",
          }}
        />
      </div>
    ),
    { ...size, fonts: [{ name: "Bricolage", data: font, weight: 700, style: "normal" }] },
  );
}

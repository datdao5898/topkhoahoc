import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import Mascot from "@/components/Mascot";
import { SITE } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

// Font Be Vietnam Pro (subset latin + vietnamese) để ảnh hiển thị đúng dấu tiếng Việt.
// Mỗi file một tên riêng: nếu dùng chung tên, Satori lấy ký tự có dấu từ file vietnamese
// đầu tiên (500) nên chữ có dấu trong tiêu đề 800 bị mảnh hơn.
async function loadFonts() {
  const dir = path.join(process.cwd(), "assets", "fonts");
  const file = (name: string) => readFile(path.join(dir, name));
  const [latin500, viet500, latin800, viet800] = await Promise.all([
    file("be-vietnam-pro-latin-500-normal.woff"),
    file("be-vietnam-pro-vietnamese-500-normal.woff"),
    file("be-vietnam-pro-latin-800-normal.woff"),
    file("be-vietnam-pro-vietnamese-800-normal.woff"),
  ]);
  return [
    { name: "BV500", data: latin500, weight: 500 as const },
    { name: "BV500V", data: viet500, weight: 500 as const },
    { name: "BV800", data: latin800, weight: 800 as const },
    { name: "BV800V", data: viet800, weight: 800 as const },
  ];
}

const regular = { fontFamily: "BV500, BV500V", fontWeight: 500 } as const;
const bold = { fontFamily: "BV800, BV800V", fontWeight: 800 } as const;

const INK = "#141414";

// Tia nắng như banner. Satori không có conic-gradient nên vẽ bằng tam giác, tâm ở linh vật.
const SUN = { x: 1010, y: 440 };
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${Math.round(SUN.x + 1400 * Math.cos(a))} ${Math.round(SUN.y + 1400 * Math.sin(a))}`;
  };
  return `M${SUN.x} ${SUN.y}L${at(i * 15)}L${at(i * 15 + 7.5)}z`;
}).join("");

const titleSize = (title: string) => (title.length <= 18 ? 112 : title.length <= 34 ? 84 : 64);

export async function renderOgImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "#ffd21f",
          color: INK,
          ...regular,
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <path d={RAYS} fill="#ffe14d" />
        </svg>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", padding: "6px 24px 10px", border: `4px solid ${INK}`, borderRadius: 40, background: "#fff", fontSize: 28, ...bold }}>
            {eyebrow}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: titleSize(title), ...bold, lineHeight: 1.12 }}>{title}</div>
          <div style={{ display: "flex", width: 800, marginTop: 20, fontSize: 32, ...regular, lineHeight: 1.4 }}>
            {subtitle.length > 170 ? `${subtitle.slice(0, 167).replace(/\s+\S*$/, "")}…` : subtitle}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, ...bold }}>{SITE.url.replace(/^https?:\/\//, "")}</div>
        <Mascot width="236" height="250" style={{ position: "absolute", right: 60, bottom: 48 }} />
      </div>
    ),
    { ...ogSize, fonts: await loadFonts() },
  );
}

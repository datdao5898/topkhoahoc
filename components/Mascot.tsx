import type { SVGProps } from "react";

const BODY = "M-140-185h280a100 100 0 0 1 100 100v175a100 100 0 0 1-100 100h-182l-140 106 55-106h-13a100 100 0 0 1-100-100v-175a100 100 0 0 1 100-100z";

/** Linh vật bong bóng chat, vẽ lại từ brand/youtube/avatar-A.png. Dùng được cả trong ảnh OG (Satori). */
export default function Mascot(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="112 104 566 600" aria-hidden="true" {...props}>
      <g stroke="#141414" strokeWidth="20" strokeLinejoin="round" strokeLinecap="round">
        <path d={BODY} transform="translate(413 373) rotate(-6.5)" fill="#141414" />
        <path d={BODY} transform="translate(393 355) rotate(-6.5)" fill="#fa7d24" />
      </g>
      <path d="M203 274q8-48 59-60" fill="none" stroke="#ffd3b5" strokeWidth="20" strokeLinecap="round" />
      <ellipse cx="281" cy="456" rx="38" ry="20" fill="#ff6b52" />
      <ellipse cx="532" cy="429" rx="38" ry="20" fill="#ff6b52" />
      <ellipse cx="303" cy="367" rx="63" ry="69" fill="#fff" stroke="#141414" strokeWidth="16" />
      <circle cx="334" cy="378" r="27" fill="#141414" />
      <circle cx="344" cy="368" r="9" fill="#fff" />
      <ellipse cx="482" cy="350" rx="63" ry="69" fill="#fff" stroke="#141414" strokeWidth="16" />
      <path d="M489 351l55-6a62 68 0 0 1-15 40q-36 8-40-34z" fill="#141414" />
      <path d="M514 353l18-2q-1 12-9 12t-9-10z" fill="#fff" />
      <path d="M420 356a62 68 0 0 1 124-13z" fill="#f2580c" stroke="#141414" strokeWidth="14" strokeLinejoin="round" />
      <g fill="none" stroke="#141414" strokeWidth="20" strokeLinecap="round">
        <path d="M227 274q56-70 133-26" />
        <path d="M415 289l120-28" />
        <path d="M368 484q55 2 93-39" strokeWidth="18" />
      </g>
      <circle cx="563" cy="200" r="72" fill="#fff" stroke="#141414" strokeWidth="16" />
      <path d="M543 178q4-18 24-18 22 1 21 21-1 14-17 19-10 4-11 14" fill="none" stroke="#f2580c" strokeWidth="18" strokeLinecap="round" />
      <circle cx="559" cy="238" r="11" fill="#f2580c" />
    </svg>
  );
}

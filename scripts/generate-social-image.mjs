import sharp from "sharp";
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#07111b"/>
      <stop offset="1" stop-color="#123049"/>
    </linearGradient>
    <radialGradient id="glow"><stop stop-color="#f97316" stop-opacity=".4"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="950" cy="300" r="360" fill="url(#glow)"/>
  <g fill="none" stroke="#f97316" stroke-width="16" opacity=".9">
    <circle cx="950" cy="325" r="165"/>
    <circle cx="950" cy="325" r="112" opacity=".62"/>
    <circle cx="950" cy="325" r="59" opacity=".38"/>
  </g>
  <path d="M950 128V522M753 325H1147" stroke="#ffffff" stroke-opacity=".15" stroke-width="2"/>
  <rect x="68" y="61" width="8" height="38" rx="4" fill="#f97316"/>
  <text x="95" y="91" fill="#ffffff" font-family="Arial,sans-serif" font-size="33" font-weight="700" letter-spacing="2">KC INDUCTION</text>
  <text x="70" y="270" fill="#ffffff" font-family="Arial,sans-serif" font-size="65" font-weight="700">Digital Induction</text>
  <text x="70" y="348" fill="#ffffff" font-family="Arial,sans-serif" font-size="65" font-weight="700">Heating Systems</text>
  <rect x="70" y="388" width="84" height="6" rx="3" fill="#f97316"/>
  <text x="70" y="446" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="26">Power supplies · Application engineering · Automation</text>
  <text x="70" y="571" fill="#94a3b8" font-family="Arial,sans-serif" font-size="21">kc-induction.com</text>
</svg>`;

const output = new URL("../app/opengraph-image.jpeg", import.meta.url);
await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(fileURLToPath(output));
await copyFile(fileURLToPath(output), fileURLToPath(new URL("../app/twitter-image.jpeg", import.meta.url)));

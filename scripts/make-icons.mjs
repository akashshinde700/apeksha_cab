// Raster copies of src/app/icon.svg: Google Search wants a favicon of 48px+ (favicon.ico / PNG),
// Apple wants a 180px PNG, and the business schema's logo must be a PNG or JPG (112px+).
//   node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from "fs";
import sharp from "sharp";

const svg = readFileSync("src/app/icon.svg");
// square canvas with a little padding, on transparent background
const png = (size, bg) =>
  sharp(svg, { density: Math.ceil((72 * size) / 64) })
    .resize(Math.round(size * 0.9), Math.round(size * 0.9), { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: Math.round(size * 0.05), bottom: size - Math.round(size * 0.9) - Math.round(size * 0.05), left: Math.round(size * 0.05), right: size - Math.round(size * 0.9) - Math.round(size * 0.05), background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(bg ? { background: bg } : false)
    .png()
    .toBuffer();

const ivory = { r: 251, g: 247, b: 241, alpha: 1 };
writeFileSync("src/app/icon.png", await png(192));
writeFileSync("src/app/apple-icon.png", await png(180, ivory));
writeFileSync("public/logo.png", await png(512, ivory));

// favicon.ico with 16, 32 and 48px PNG frames (PNG-in-ICO, read by every modern browser and Google)
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((s) => png(s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(frames[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += frames[i].length;
  return e;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...dir, ...frames]));
console.log("icon.png 192, apple-icon.png 180, favicon.ico 16/32/48, public/logo.png 512");

// Re-encodes the PNG/JPEG textures inside a .glb as WebP (glTF extension EXT_texture_webp, which
// three.js's GLTFLoader reads). Geometry and every other byte are copied unchanged.
// A texture keeps its original encoding when WebP isn't smaller.
//   node scripts/glb-webp.mjs <in.glb> <out.glb> [quality=88]
import { readFileSync, writeFileSync } from "fs";
import sharp from "sharp";

const [input, output, q = "88"] = process.argv.slice(2);
const quality = Number(q);
const MIN_PSNR = 38; // dB against the original; below this a lossy texture can look visibly off

async function psnr(a, b) {
  const [x, y] = await Promise.all([a, b].map((buf) => sharp(buf).ensureAlpha().raw().toBuffer()));
  let se = 0;
  for (let k = 0; k < x.length; k++) se += (x[k] - y[k]) ** 2;
  return se ? 10 * Math.log10((255 * 255) / (se / x.length)) : Infinity;
}
const glb = readFileSync(input);
if (glb.toString("latin1", 0, 4) !== "glTF") throw new Error("not a .glb");

// chunks: JSON, then BIN
const jsonLen = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, 20 + jsonLen));
const binStart = 20 + jsonLen + 8;
const bin = glb.subarray(binStart, binStart + glb.readUInt32LE(20 + jsonLen));

// every byte range of buffer 0 that something points at: plain buffer views, and the compressed
// data of EXT_meshopt_compression views (whose own buffer is a data-less fallback)
const refs = [];
for (const bv of json.bufferViews) {
  if (bv.buffer === 0) refs.push(bv);
  const m = bv.extensions?.EXT_meshopt_compression;
  if (m?.buffer === 0) refs.push(m);
}

// new bytes for each image's buffer view
const replaced = new Map();
let before = 0;
let after = 0;
for (const [i, img] of (json.images ?? []).entries()) {
  if (img.bufferView === undefined || !/png|jpeg/.test(img.mimeType)) continue;
  const bv = json.bufferViews[img.bufferView];
  const src = bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);
  // exact: keep the colour under transparent pixels (alpha-tested textures, e.g. stitching, need it)
  let webp = await sharp(src).webp({ quality, alphaQuality: 100, effort: 6, smartSubsample: true, exact: true }).toBuffer();
  const db = await psnr(src, webp);
  let how = `lossy ${db.toFixed(1)} dB`;
  if (db < MIN_PSNR) {
    // noisy maps (e.g. a speaker grille's occlusion) blur when lossy: store those losslessly
    webp = await sharp(src).webp({ lossless: true, exact: true, effort: 6 }).toBuffer();
    how = "lossless";
  }
  before += src.length;
  if (webp.length >= src.length) {
    after += src.length;
    console.log(`image ${i}: kept ${img.mimeType} (${src.length} B)`);
    continue;
  }
  after += webp.length;
  replaced.set(img.bufferView, webp);
  img.mimeType = "image/webp";
  console.log(`image ${i}: ${src.length} -> ${webp.length} B (${how})`);
}

// point textures whose image is now WebP at it through EXT_texture_webp (no fallback: all
// browsers three.js targets decode WebP)
const webpImages = new Set(json.images.flatMap((img, i) => (img.mimeType === "image/webp" ? [i] : [])));
for (const tex of json.textures ?? []) {
  if (!webpImages.has(tex.source)) continue;
  tex.extensions = { ...tex.extensions, EXT_texture_webp: { source: tex.source } };
  delete tex.source;
}
if (webpImages.size) {
  for (const key of ["extensionsUsed", "extensionsRequired"]) json[key] = [...new Set([...(json[key] ?? []), "EXT_texture_webp"])];
}

// repack buffer 0: copy each distinct range once (ranges can be shared), 4-byte aligned
const parts = [];
let offset = 0;
const moved = new Map(); // "old offset:length" -> new offset
const imageViews = new Set(replaced.keys());
for (const ref of refs.sort((a, b) => (a.byteOffset ?? 0) - (b.byteOffset ?? 0))) {
  const viewIndex = json.bufferViews.indexOf(ref);
  const key = `${ref.byteOffset ?? 0}:${ref.byteLength}`;
  let bytes = imageViews.has(viewIndex) ? replaced.get(viewIndex) : null;
  if (!bytes && moved.has(key)) {
    ref.byteOffset = moved.get(key);
    continue;
  }
  bytes ??= bin.subarray(ref.byteOffset ?? 0, (ref.byteOffset ?? 0) + ref.byteLength);
  const pad = (4 - (offset % 4)) % 4;
  if (pad) parts.push(Buffer.alloc(pad));
  offset += pad;
  if (!imageViews.has(viewIndex)) moved.set(key, offset);
  ref.byteOffset = offset;
  ref.byteLength = bytes.length;
  parts.push(bytes);
  offset += bytes.length;
}
const pad = (4 - (offset % 4)) % 4;
if (pad) parts.push(Buffer.alloc(pad));
const newBin = Buffer.concat(parts);
json.buffers[0].byteLength = newBin.length;

// write the .glb back out
let jsonBuf = Buffer.from(JSON.stringify(json), "utf8");
jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
const header = Buffer.alloc(12);
header.write("glTF", 0, "latin1");
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + newBin.length, 8);
const chunk = (len, type) => {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(len, 0);
  h.write(type, 4, "latin1");
  return h;
};
writeFileSync(output, Buffer.concat([header, chunk(jsonBuf.length, "JSON"), jsonBuf, chunk(newBin.length, "BIN\0"), newBin]));
console.log(`textures ${before} -> ${after} B; file ${glb.length} -> ${12 + 8 + jsonBuf.length + 8 + newBin.length} B`);

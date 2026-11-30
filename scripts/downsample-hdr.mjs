// Makes a small preview copy of a Radiance .hdr (RGBE) environment map, box-filtered in linear light.
// The home page loads the preview first so the 3D scene shows fast, then swaps in the full map.
//   node scripts/downsample-hdr.mjs <in.hdr> <out.hdr> [factor=4]
import { readFileSync, writeFileSync } from "fs";

const [input, output, f = "4"] = process.argv.slice(2);
const factor = Number(f);
const buf = readFileSync(input);

// header: text lines up to a blank line, then "-Y H +X W"
let pos = 0;
const line = () => {
  const end = buf.indexOf(10, pos);
  const s = buf.toString("latin1", pos, end);
  pos = end + 1;
  return s;
};
if (!line().startsWith("#?")) throw new Error("not a Radiance file");
while (line() !== "");
const m = /-Y (\d+) \+X (\d+)/.exec(line());
if (!m) throw new Error("unsupported orientation");
const H = Number(m[1]);
const W = Number(m[2]);

// decode every scanline (new-style RLE, or flat) to RGBE bytes
const rgbe = new Uint8Array(W * H * 4);
const row = new Uint8Array(W * 4);
for (let y = 0; y < H; y++) {
  if (buf[pos] === 2 && buf[pos + 1] === 2 && ((buf[pos + 2] << 8) | buf[pos + 3]) === W) {
    pos += 4;
    for (let c = 0; c < 4; c++) {
      let x = 0;
      while (x < W) {
        let n = buf[pos++];
        if (n > 128) {
          n -= 128;
          row.fill(buf[pos++], c * W + x, c * W + x + n);
        } else {
          row.set(buf.subarray(pos, pos + n), c * W + x);
          pos += n;
        }
        x += n;
      }
    }
    for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) rgbe[(y * W + x) * 4 + c] = row[c * W + x];
  } else {
    rgbe.set(buf.subarray(pos, pos + W * 4), y * W * 4);
    pos += W * 4;
  }
}

// box-filter in float
const w = W / factor;
const h = H / factor;
const out = new Uint8Array(w * h * 4);
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const sum = [0, 0, 0];
    for (let dy = 0; dy < factor; dy++)
      for (let dx = 0; dx < factor; dx++) {
        const i = ((y * factor + dy) * W + x * factor + dx) * 4;
        const e = rgbe[i + 3];
        if (!e) continue;
        const s = Math.pow(2, e - 136);
        for (let c = 0; c < 3; c++) sum[c] += rgbe[i + c] * s;
      }
    const v = sum.map((s) => s / (factor * factor));
    const max = Math.max(...v);
    const o = (y * w + x) * 4;
    if (max < 1e-32) continue;
    const exp = Math.floor(Math.log2(max)) + 1; // frexp: max = m * 2^exp, m in [0.5, 1)
    const scale = 256 / Math.pow(2, exp);
    for (let c = 0; c < 3; c++) out[o + c] = Math.min(255, Math.floor(v[c] * scale));
    out[o + 3] = exp + 128;
  }

// encode with new-style RLE
const chunks = [Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`, "latin1")];
for (let y = 0; y < h; y++) {
  const bytes = [2, 2, w >> 8, w & 255];
  for (let c = 0; c < 4; c++) {
    const ch = Array.from({ length: w }, (_, x) => out[(y * w + x) * 4 + c]);
    let x = 0;
    while (x < w) {
      let run = 1;
      while (x + run < w && run < 127 && ch[x + run] === ch[x]) run++;
      if (run >= 3) {
        bytes.push(128 + run, ch[x]);
        x += run;
        continue;
      }
      let lit = 0;
      while (x + lit < w && lit < 128 && !(x + lit + 2 < w && ch[x + lit] === ch[x + lit + 1] && ch[x + lit] === ch[x + lit + 2])) lit++;
      bytes.push(lit, ...ch.slice(x, x + lit));
      x += lit;
    }
  }
  chunks.push(Buffer.from(bytes));
}
writeFileSync(output, Buffer.concat(chunks));
console.log(`${W}x${H} -> ${w}x${h}: ${output}`);

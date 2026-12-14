import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";

function crc(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = size / 2;
  const cy = size / 2;
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const o = row + 1 + x * 4;
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;
      const dx = Math.abs(nx - 0.5) * 2;
      const dy = Math.abs(ny - 0.5) * 2;
      const round = Math.max(dx, dy) > 0.86 && dx * dx + dy * dy > 0.95;
      let r = 15, g = 110, b = 98, a = 255;
      if (round) a = 0;
      const face = (nx - 0.5) ** 2 / 0.07 + (ny - 0.46) ** 2 / 0.08 < 1;
      const hair = ny < 0.42 && (nx - 0.5) ** 2 / 0.08 + (ny - 0.38) ** 2 / 0.05 < 1;
      const eyeL = (nx - 0.43) ** 2 + (ny - 0.46) ** 2 < 0.0012;
      const eyeR = (nx - 0.57) ** 2 + (ny - 0.46) ** 2 < 0.0012;
      const smile = Math.abs(ny - (0.54 + ((nx - 0.5) ** 2) * 1.1)) < 0.012 && nx > 0.4 && nx < 0.6 && ny > 0.52;
      const hoodie = ny > 0.64 && ny < 0.9 && Math.abs(nx - 0.5) < 0.22 + (ny - 0.64) * 0.35;
      const gold = (nx - 0.78) ** 2 + (ny - 0.22) ** 2 < 0.012;
      if (face) [r, g, b] = [243, 199, 165];
      if (hair) [r, g, b] = [107, 62, 38];
      if (hoodie) [r, g, b] = [244, 197, 106];
      if (eyeL || eyeR || smile) [r, g, b] = [28, 36, 48];
      if (gold) [r, g, b] = [227, 163, 34];
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const dir = path.resolve("public");
fs.writeFileSync(path.join(dir, "icon-192.png"), png(192));
fs.writeFileSync(path.join(dir, "icon-512.png"), png(512));
fs.writeFileSync(path.join(dir, "apple-touch-icon.png"), png(180));
console.log("icons ok");

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function blendPixel(buf, idx, r, g, b, a) {
  const alpha = a / 255;
  const inv = 1 - alpha;
  buf[idx] = Math.round(r * alpha + buf[idx] * inv);
  buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * inv);
  buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * inv);
  buf[idx + 3] = Math.min(255, Math.round(a + buf[idx + 3] * inv));
}

function renderIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const bgR = 91;
  const bgG = 127;
  const bgB = 43;
  const radius = maskable ? 0 : size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      let inside = true;
      if (radius > 0) {
        const dx = Math.max(radius - x, 0, x - (size - 1 - radius));
        const dy = Math.max(radius - y, 0, y - (size - 1 - radius));
        inside = dx * dx + dy * dy <= radius * radius;
      }

      if (inside) {
        rgba[idx] = bgR;
        rgba[idx + 1] = bgG;
        rgba[idx + 2] = bgB;
        rgba[idx + 3] = 255;
      }

      // Draw crisp stylized olive leaf in the center (scaled for maskable safe zone)
      const scale = maskable ? 0.62 : 0.78;
      const nx = (x / size - 0.5) / scale;
      const ny = (y / size - 0.5) / scale;

      // Rotate coordinates -38 degrees for diagonal olive leaf
      const angle = -0.66;
      const rx = nx * Math.cos(angle) - ny * Math.sin(angle);
      const ry = nx * Math.sin(angle) + ny * Math.cos(angle);

      // Almond/leaf shape: |ry| <= 0.24 * (1 - (rx / 0.45)^2)
      const leafX = rx / 0.42;
      if (Math.abs(leafX) <= 1) {
        const halfWidth = 0.21 * Math.cos((leafX * Math.PI) / 2);
        const dist = Math.abs(ry) - halfWidth;
        if (dist <= 0.015) {
          const aa = dist <= 0 ? 1 : Math.max(0, 1 - dist / 0.015);
          // Central vein cutout
          const veinDist = Math.abs(ry);
          if (veinDist < 0.016 && rx > -0.35 && rx < 0.28) {
            blendPixel(rgba, idx, 91, 127, 43, Math.round(220 * aa));
          } else {
            blendPixel(rgba, idx, 255, 255, 255, Math.round(255 * aa));
          }
        }
      }

      // Small olive fruit accent circle
      const ox = nx + 0.16;
      const oy = ny + 0.16;
      const oDist = Math.sqrt(ox * ox + oy * oy) - 0.085;
      if (oDist <= 0.012) {
        const aa = oDist <= 0 ? 1 : Math.max(0, 1 - oDist / 0.012);
        blendPixel(rgba, idx, 230, 240, 214, Math.round(255 * aa));
      }
    }
  }

  const rawRows = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    rawRows[rowStart] = 0;
    rgba.copy(rawRows, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(rawRows);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const publicDir = path.resolve(process.cwd(), 'public');
const iconsDir = path.join(publicDir, 'icons');
fs.mkdirSync(iconsDir, { recursive: true });

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), renderIcon(192, false));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), renderIcon(512, false));
fs.writeFileSync(path.join(iconsDir, 'icon-maskable-512.png'), renderIcon(512, true));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), renderIcon(180, true));

console.log('Generated PWA icons successfully.');

/**
 * Minimal PNG reader and writer for the art scripts: 8-bit RGB, RGBA or palette,
 * non-interlaced in; a palette out if 256 colours do, else RGBA. Enough for AI generator output, with no dependency.
 */
import { deflateSync, inflateSync } from 'node:zlib';
import { type Bitmap, createBitmap } from '../src/core/art/pixels';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function decodePng(png: Buffer): Bitmap {
  if (!png.subarray(0, 8).equals(SIGNATURE)) throw new Error('Not a PNG');
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const [bitDepth, colorType, , , interlace] = png.subarray(24, 29);
  const channels = { 2: 3, 3: 1, 6: 4 }[colorType ?? -1] ?? 0;
  if (bitDepth !== 8 || channels === 0 || interlace !== 0) {
    throw new Error(
      `Unsupported PNG (depth ${bitDepth}, color type ${colorType}, interlace ${interlace})`,
    );
  }

  const idat: Buffer[] = [];
  let palette = Buffer.alloc(0);
  let alphas = Buffer.alloc(0);
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IDAT') idat.push(data);
    else if (type === 'PLTE') palette = Buffer.from(data);
    else if (type === 'tRNS') alphas = Buffer.from(data);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));

  // Undo the per-row filters (PNG spec §9), then widen RGB to RGBA.
  const stride = width * channels;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? (rows[y * stride + i - channels] ?? 0) : 0;
      const b = y > 0 ? (rows[(y - 1) * stride + i] ?? 0) : 0;
      const c = y > 0 && i >= channels ? (rows[(y - 1) * stride + i - channels] ?? 0) : 0;
      const x = line[i] ?? 0;
      let value: number;
      switch (filter) {
        case 0:
          value = x;
          break;
        case 1:
          value = x + a;
          break;
        case 2:
          value = x + b;
          break;
        case 3:
          value = x + ((a + b) >> 1);
          break;
        case 4:
          value = x + paeth(a, b, c);
          break;
        default:
          throw new Error(`Bad PNG filter ${filter} on row ${y}`);
      }
      rows[y * stride + i] = value & 0xff;
    }
  }

  const image = createBitmap(width, height);
  for (let p = 0; p < width * height; p++) {
    if (colorType === 3) {
      const i = rows[p] ?? 0;
      for (let k = 0; k < 3; k++) image.data[p * 4 + k] = palette[i * 3 + k] ?? 0;
      image.data[p * 4 + 3] = alphas[i] ?? 255;
      continue;
    }
    image.data[p * 4] = rows[p * channels] ?? 0;
    image.data[p * 4 + 1] = rows[p * channels + 1] ?? 0;
    image.data[p * 4 + 2] = rows[p * channels + 2] ?? 0;
    image.data[p * 4 + 3] = channels === 4 ? (rows[p * channels + 3] ?? 0) : 255;
  }
  return image;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

export function encodePng(image: Bitmap): Buffer {
  const indexed = indexColors(image);
  const channels = indexed === null ? 4 : 1;
  const pixels = indexed?.pixels ?? image.data;
  const stride = image.width * channels;
  const raw = Buffer.alloc((stride + 1) * image.height);
  for (let y = 0; y < image.height; y++) {
    // Filter byte 0 (none), then the row as is.
    raw.set(pixels.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(image.width, 0);
  ihdr.writeUInt32BE(image.height, 4);
  ihdr.set([8, indexed === null ? 6 : 3, 0, 0, 0], 8);
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', ihdr),
    ...(indexed === null ? [] : [chunk('PLTE', indexed.palette), chunk('tRNS', indexed.alphas)]),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * The same image in 256 colours at most: the rarest ones go to the nearest that
 * stays. For the large drawings whose mixed tints overflow a palette by a few
 * hundred pixels, and weigh four times more for it.
 */
export function within256(image: Bitmap): Bitmap {
  const words = new DataView(image.data.buffer, image.data.byteOffset, image.data.byteLength);
  const counts = new Map<number, number>();
  for (let at = 0; at < image.data.length; at += 4) {
    const color = words.getUint32(at);
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  if (counts.size <= 256) return image;
  const sorted = [...counts].sort(([a, m], [b, n]) => n - m || a - b).map(([color]) => color);
  const kept = sorted.slice(0, 256);
  const channel = (color: number, k: number): number => (color >>> (24 - k * 8)) & 255;
  const apart = (a: number, b: number): number =>
    [0, 1, 2, 3].reduce((sum, k) => sum + (channel(a, k) - channel(b, k)) ** 2, 0);
  const nearest = new Map(
    sorted
      .slice(256)
      .map((color) => [color, kept.reduce((a, b) => (apart(color, b) < apart(color, a) ? b : a))]),
  );
  const out = createBitmap(image.width, image.height);
  const outWords = new DataView(out.data.buffer, out.data.byteOffset, out.data.byteLength);
  for (let at = 0; at < image.data.length; at += 4) {
    const color = words.getUint32(at);
    outWords.setUint32(at, nearest.get(color) ?? color);
  }
  return out;
}

/** The image as one byte a pixel into a palette, a quarter lighter; null past 256 colours. */
function indexColors(
  image: Bitmap,
): { palette: Buffer; alphas: Buffer; pixels: Uint8Array } | null {
  const { data } = image;
  const seen = new Map<number, number>();
  const palette: number[] = [];
  const alphas: number[] = [];
  const pixels = new Uint8Array(image.width * image.height);
  for (let p = 0; p < pixels.length; p++) {
    const [r, g, b, a] = [
      data[p * 4] ?? 0,
      data[p * 4 + 1] ?? 0,
      data[p * 4 + 2] ?? 0,
      data[p * 4 + 3] ?? 0,
    ] as const;
    const color = ((r << 24) | (g << 16) | (b << 8) | a) >>> 0;
    let index = seen.get(color);
    if (index === undefined) {
      if (seen.size === 256) return null;
      index = seen.size;
      seen.set(color, index);
      palette.push(r, g, b);
      alphas.push(a);
    }
    pixels[p] = index;
  }
  return { palette: Buffer.from(palette), alphas: Buffer.from(alphas), pixels };
}

/**
 * Drops the bottom rows of a non-interlaced PNG so its height is a multiple of `step`.
 * PNG row filters only look at rows above, so cutting the tail of the image data is safe.
 * Throws if the width is not whole tiles, or the image is shorter than one tile.
 */
export function trimPngHeight(png: Buffer, step: number): { png: Buffer; trimmed: number } {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width % step !== 0) throw new Error(`PNG width ${width} is not a multiple of ${step}`);
  if (height < step) throw new Error(`PNG height ${height} is under ${step}: nothing to keep`);
  const [bitDepth, colorType, , , interlace] = png.subarray(24, 29);
  const keep = height - (height % step);
  if (keep === height) return { png, trimmed: 0 };
  if (interlace !== 0) throw new Error('Interlaced PNG: cannot trim');

  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType ?? -1];
  if (channels === undefined || bitDepth === undefined) throw new Error('Unknown PNG format');
  const rowBytes = 1 + Math.ceil((width * channels * bitDepth) / 8);

  const before: Buffer[] = [];
  const idat: Buffer[] = [];
  const after: Buffer[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    const part = png.subarray(at, at + 12 + length);
    const type = part.toString('latin1', 4, 8);
    if (type === 'IDAT') idat.push(part.subarray(8, 8 + length));
    else (idat.length ? after : before).push(part);
    at += 12 + length;
  }

  const ihdr = before[0];
  if (ihdr === undefined) throw new Error('PNG without IHDR');
  const ihdrData = Buffer.from(ihdr.subarray(8, 8 + 13));
  ihdrData.writeUInt32BE(keep, 4);
  const data = inflateSync(Buffer.concat(idat)).subarray(0, keep * rowBytes);
  return {
    png: Buffer.concat([
      png.subarray(0, 8),
      chunk('IHDR', ihdrData),
      ...before.slice(1),
      chunk('IDAT', deflateSync(data)),
      ...after,
    ]),
    trimmed: height - keep,
  };
}

/** One PNG chunk: length, type, data, CRC. */
export function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

function crc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

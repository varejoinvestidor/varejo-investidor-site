import { randomUUID } from "node:crypto";

export const MAX_PUBLISHER_IMAGE_BYTES = 10 * 1024 * 1024;

export function inspectPublisherImage(bytes: Buffer, declaredType: string) {
  if (!bytes.length || bytes.length > MAX_PUBLISHER_IMAGE_BYTES) return null;
  const is = (offset: number, value: string) => bytes.subarray(offset, offset + value.length).toString("ascii") === value;
  const n = bytes.length;
  let type = "";
  let ext = "";
  if (n >= 12 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 && bytes.lastIndexOf(Buffer.from([0xff, 0xd9])) >= Math.max(3, n - 65538)) {
    type = "image/jpeg"; ext = "jpg";
  } else if (n >= 45 && bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) && bytes.readUInt32BE(8) === 13 && is(12, "IHDR") && bytes.readUInt32BE(n - 12) === 0 && bytes.subarray(n - 8).equals(Buffer.from("49454e44ae426082", "hex"))) {
    type = "image/png"; ext = "png";
  } else if (n >= 20 && is(0, "RIFF") && is(8, "WEBP") && bytes.readUInt32LE(4) >= 12 && bytes.readUInt32LE(4) <= n - 8 && n - 8 - bytes.readUInt32LE(4) <= 65536 && ["VP8 ", "VP8L", "VP8X"].some(tag => is(12, tag))) {
    type = "image/webp"; ext = "webp";
  } else if (n >= 20 && (is(0, "GIF87a") || is(0, "GIF89a")) && bytes.readUInt16LE(6) > 0 && bytes.readUInt16LE(8) > 0 && bytes[n - 1] === 0x3b) {
    type = "image/gif"; ext = "gif";
  } else if (n >= 24 && is(4, "ftyp")) {
    const end = bytes.readUInt32BE(0);
    if (end >= 16 && end <= n - 8 && end % 4 === 0) {
      const marks = [8];
      for (let i = 16; i < end; i += 4) marks.push(i);
      if (marks.some(i => is(i, "avif") || is(i, "avis"))) {
        let hasMeta = false;
        let hasMovie = false;
        let position = end;
        while (position + 8 <= n) {
          const size = bytes.readUInt32BE(position);
          const header = size === 1 ? 16 : 8;
          if (position + header > n) break;
          const actual = size === 0 ? n - position : size === 1 ? Number(bytes.readBigUInt64BE(position + 8)) : size;
          if (actual < header || actual > n - position) break;
          if (is(position + 4, "meta") && actual >= header + 4) hasMeta = true;
          if (is(position + 4, "moov") && actual >= header + 8) hasMovie = true;
          position += actual;
        }
        if (position === n && (hasMeta || hasMovie)) { type = "image/avif"; ext = "avif"; }
      }
    }
  }
  return type && type === declaredType ? { type, ext } : null;
}

export function newPublisherMediaPath(ext: string) {
  return `uploads/${randomUUID()}.${ext}`;
}


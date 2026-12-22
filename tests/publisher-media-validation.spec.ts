import { expect, test } from "@playwright/test";
import { inspectPublisherImage, MAX_PUBLISHER_IMAGE_BYTES, newPublisherMediaPath } from "../src/publisher/media/uploadValidation";

// Tiny synthetic images, generated locally; no user content or network reads.
const fixtures = {
  "jpg": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAIAAgDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAVAQEBAAAAAAAAAAAAAAAAAAAHCf/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ADoDFU3/2Q==",
  "png": "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGUExURf8AAP///0EdNBEAAAABYktHRAH/Ai3eAAAAB3RJTUUH6gwWBTgxiwMJLAAAAAtJREFUCNdjYEAFAAAQAAGhxSHBAAAAJXRFWHRkYXRlOmNyZWF0ZQAyMDI2LTEyLTIyVDA1OjU2OjQ5KzAwOjAwTJaQXgAAACV0RVh0ZGF0ZTptb2RpZnkAMjAyNi0xMi0yMlQwNTo1Njo0OSswMDowMD3LKOIAAAAodEVYdGRhdGU6dGltZXN0YW1wADIwMjYtMTItMjJUMDU6NTY6NDkrMDA6MDBq3gk9AAAAAElFTkSuQmCC",
  "webp": "UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoIAAgAAgA0JaACdLoB+AADsAD+8MQL/yC5YXXI1/8gP+QH/ID/+PIAAAA=",
  "gif": "R0lGODlhCAAIAPAAAP8AAAAAACH5BAAAAAAALAAAAAAIAAgAAAIHhI+py+1dAAA7",
  "avif": "AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAlAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAAIAAAACAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EgAAAAAAATY29scm5jbHgAAQACAACAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAtbWRhdAoMIAAAARfn/80BDQAgMhUQAMAAAAKAAAAF9e9k3XMB45obYdg="
} as const;
const image = (ext: keyof typeof fixtures) => Buffer.from(fixtures[ext], "base64");

test("accepts supported real image formats, rejects mismatches and short files", () => {
  for (const ext of Object.keys(fixtures) as (keyof typeof fixtures)[]) {
    const type = ext === "jpg" ? "image/jpeg" : "image/" + ext;
    const file = image(ext);
    expect(inspectPublisherImage(file, type)).toEqual({ type, ext });
    expect(inspectPublisherImage(file, "text/html")).toBeNull();
    expect(inspectPublisherImage(file.subarray(0, 7), type)).toBeNull();
  }
});
test("rejects empty, oversize or non-image payloads and creates unique paths", () => {
  expect(inspectPublisherImage(Buffer.alloc(0), "image/png")).toBeNull();
  expect(inspectPublisherImage(Buffer.alloc(MAX_PUBLISHER_IMAGE_BYTES+1), "image/png")).toBeNull();
  expect(inspectPublisherImage(Buffer.from("<svg onload=alert(1)>"), "image/png")).toBeNull();
  const paths = new Set(Array.from({ length: 1000 }, () => newPublisherMediaPath("avif")));
  expect(paths.size).toBe(1000);
  expect([...paths].every(p => /^uploads\/[0-9a-f-]{36}\.avif$/.test(p))).toBe(true);
});
test("accepts bounded padding and free boxes, rejects truncated AVIF", () => {
  const avif = image("avif"), ftyp = avif.readUInt32BE(0);
  const free = Buffer.from("0000000866726565", "hex");
  expect(inspectPublisherImage(Buffer.concat([avif.subarray(0,ftyp),free,avif.subarray(ftyp)]),"image/avif")?.ext).toBe("avif");
  expect(inspectPublisherImage(Buffer.concat([image("jpg"),Buffer.from([0,0,0])]),"image/jpeg")?.ext).toBe("jpg");
  expect(inspectPublisherImage(Buffer.concat([image("webp"),Buffer.from([0,0])]),"image/webp")?.ext).toBe("webp");
  expect(inspectPublisherImage(avif.subarray(0,avif.length-2),"image/avif")).toBeNull();
});

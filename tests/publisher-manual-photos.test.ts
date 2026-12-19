import assert from "node:assert/strict";
import test from "node:test";
import { MANUAL_PHOTO_BUCKET, manualPhotoName, manualPhotoPath, removeManualPhotoObject } from "../src/publisher/media/manual-photos";

const owner = "11111111-2222-4333-8444-555555555555";
const key = "99999999-1111-4222-8333-444444444444";
const valid = manualPhotoName(key, "teste isolado.png");

test("uses the dedicated bucket and server-built owner prefix", () => {
  assert.equal(MANUAL_PHOTO_BUCKET, "publisher-manual-photo-staging");
  assert.equal(valid, key + "__teste_isolado.png");
  assert.equal(manualPhotoPath(owner, valid), "manual/" + owner + "/" + valid);
});

test("rejects public paths, other prefixes, URL syntax and invalid actor path", () => {
  for (const value of ["uploads/foto.png", "n8n/foto.png", "manual/" + owner + "/" + valid, "../" + valid, key + "__dir/file.png", key + "__file.png?token=abc", key + "__%2F.png", null]) {
    assert.equal(manualPhotoPath(owner, value), null);
  }
  assert.equal(manualPhotoPath("../", valid), null);
});

test("guards authentication and confirmation before touching Storage", async () => {
  const storage = { async remove() { throw Error("should not be called"); } };
  for (const [ownerId, name, confirmed] of [[null, valid, true], [owner, valid, false], [owner, "uploads/foto.png", true]] as const) {
    assert.equal((await removeManualPhotoObject({ ownerId, name, confirmed, storage })).ok, false);
  }
});

test("removes exactly one verified temporary object through the Storage API", async () => {
  const calls: string[][] = [];
  const storage = { async remove(paths: string[]) { calls.push(paths); return { data: [{ name: valid }], error: null }; } };
  assert.deepEqual(await removeManualPhotoObject({ ownerId: owner, name: valid, confirmed: true, storage }), { ok: true });
  assert.deepEqual(calls, [["manual/" + owner + "/" + valid]]);
});

test("does not claim successful deletion for a failure or ambiguous response", async () => {
  for (const result of [{ data: null, error: { message: "permission denied" } }, { data: [], error: null }, { data: [{}, {}], error: null }]) {
    const storage = { async remove() { return result; } };
    assert.equal((await removeManualPhotoObject({ ownerId: owner, name: valid, confirmed: true, storage })).ok, false);
  }
});

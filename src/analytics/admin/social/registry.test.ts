import { test } from "node:test";
import assert from "node:assert/strict";
import { baselineStart, getSocialEvidence, growthFromMeasurements, socialProfiles, type Measurement } from "./registry";

const confirmed = (day: string, count: number, method = "native", comparable = true): Measurement => ({
  day, count, source: { label: "Fixture de teste" }, method, comparable,
});

test("WhatsApp is drawn exclusively from the 22-language public directory with 44 distinct channel IDs", () => {
  const whatsapp = socialProfiles.filter(({ platform }) => platform === "WhatsApp");
  assert.equal(whatsapp.length, 44);
  assert.equal(new Set(whatsapp.flatMap(({ languages }) => languages)).size, 22);
  assert.equal(new Set(whatsapp.map(({ url }) => url)).size, 44);
  for (const profile of whatsapp) {
    assert.match(profile.url, /^https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+$/);
    assert.match(profile.label, /^Canal (Formiga|Lobo)$/);
  }
  assert.equal(new Set(socialProfiles.map((profile) => profile.id)).size, socialProfiles.length);
});

test("missing public evidence never silently becomes a zero or a paused profile", () => {
  assert.equal(getSocialEvidence("instagram-pt").status, undefined);
  assert.equal(growthFromMeasurements(getSocialEvidence("instagram-pt").measurements).latest, undefined);
  assert.equal(growthFromMeasurements(getSocialEvidence("x-pt").measurements).latest?.count, 10);
  assert.equal(getSocialEvidence("threads-hi").publication?.day, baselineStart);
  assert.equal(growthFromMeasurements(getSocialEvidence("threads-fr").measurements).latest?.count, 0);
  assert.equal(growthFromMeasurements(getSocialEvidence("threads-hi").measurements).latest?.count, 201);
});

test("requires two real days since baseline with comparable readings from the same method", () => {
  const first = confirmed("2026-12-13", 10);
  const second = confirmed("2026-12-14", 12);
  assert.equal(growthFromMeasurements([first]).delta, undefined);
  assert.equal(growthFromMeasurements([confirmed("2026-12-12", 5), first]).delta, undefined);
  assert.equal(growthFromMeasurements([first, confirmed("2026-12-13", 11)]).delta, undefined);
  assert.equal(growthFromMeasurements([first, confirmed("2026-12-14", 21, "index", false)]).delta, undefined);
  assert.equal(growthFromMeasurements([first, confirmed("2026-12-14", 21, "alternate")]).delta, undefined);
  assert.equal(growthFromMeasurements([second, first]).delta, 2);
  assert.equal(growthFromMeasurements([second, first]).ratio, 0.2);
});

test("a confirmed zero is not missing, and growth from zero has no percentage", () => {
  const result = growthFromMeasurements([confirmed("2026-12-13", 0), confirmed("2026-12-14", 5)]);
  assert.equal(result.previous?.count, 0);
  assert.equal(result.delta, 5);
  assert.equal(result.ratio, undefined);
});

test("records all 14 YouTube Studio measurements without inventing publication state", () => {
  const youtube = socialProfiles.filter(({ platform }) => platform === "YouTube");
  assert.equal(youtube.length, 14);
  assert.equal(youtube.filter((profile) => growthFromMeasurements(getSocialEvidence(profile.id).measurements).latest).length, 14);
  assert.equal(growthFromMeasurements(getSocialEvidence("youtube-pt").measurements).latest?.count, 1280);
  assert.equal(growthFromMeasurements(getSocialEvidence("youtube-vi").measurements).latest?.count, 0);
  assert.equal(getSocialEvidence("youtube-fa").publication, undefined);
});

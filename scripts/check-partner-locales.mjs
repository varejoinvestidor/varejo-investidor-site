import { SUPPORTED_LOCALES } from "../src/i18n/locales.ts";
import { missingFlatKeys } from "../src/partners/applyFlat.ts";
import { partnersCopy, partnersCopyFor } from "../src/partners/copy.ts";
import { commercialCopyFor } from "../src/partners/commercial.ts";
import { journeyCopyFor } from "../src/partners/journey.ts";
import { localePack } from "../src/partners/packs/index.ts";

const en = partnersCopy.en;
const enCommercial = commercialCopyFor("en");
const enJourney = journeyCopyFor("en");

const allowSame = new Set([
  "nav",
  "heroEyebrow",
  "productsEyebrow",
  "rewardsEyebrow",
  "officesEyebrow",
  "deskEyebrow",
  "products.0.title",
  "form.email",
  "commercial.products",
]);

let failed = 0;
for (const locale of SUPPORTED_LOCALES) {
  if (locale === "pt" || locale === "en" || locale === "es") {
    const copy = partnersCopyFor(locale);
    if (copy.heroTitle === partnersCopy.en.heroTitle && locale !== "en") {
      console.log("FAIL", locale, "hero still English");
      failed++;
    }
    continue;
  }
  const pack = localePack(locale);
  if (!pack) {
    console.log("FAIL", locale, "missing pack");
    failed++;
    continue;
  }
  const missing = [
    ...missingFlatKeys(en, pack),
    ...missingFlatKeys(enCommercial, pack, "commercial"),
    ...missingFlatKeys(enJourney, pack, "journey"),
  ];
  if (missing.length) {
    console.log("FAIL", locale, "missing", missing.length, missing.slice(0, 6).join(", "));
    failed++;
  }
  const copy = partnersCopyFor(locale);
  const commercial = commercialCopyFor(locale);
  const journey = journeyCopyFor(locale);
  if (/[áàâãéêíóôõúç]/i.test(copy.heroTitle + copy.visionTitle + journey.motto) && !["vi"].includes(locale)) {
    // accented latin is fine for european languages
  }
  const same = [];
  for (const key of ["heroTitle", "visionTitle", "visionText", "affiliateTitle", "economicNote"]) {
    if (copy[key] === en[key] && !allowSame.has(key)) same.push(key);
  }
  if (commercial.earnTitle === enCommercial.earnTitle) same.push("earnTitle");
  if (journey.motto === enJourney.motto) same.push("motto");
  if (same.length) {
    console.log("FAIL", locale, "still English", same.join(", "));
    failed++;
  }
  if (locale !== "en" && /\b(the|and|with|your)\b/i.test(copy.visionText) && !["tl", "id"].includes(locale)) {
    console.log("WARN", locale, "visionText has English function words");
  }
  console.log("OK", locale, copy.visionFigure, "|", copy.visionTitle);
}

if (failed) {
  console.error("failed", failed);
  process.exit(1);
}
console.log("all locale packs complete");

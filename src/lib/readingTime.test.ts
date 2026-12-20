import assert from "node:assert/strict";
import { test } from "node:test";
import { countReadingWords, readingMinutesForText } from "./readingTime";
import { estimateReadingTimeMinutes } from "../publisher/public/tiptapPlainText";

const text = (value: string) => ({ type: "text", text: value });
const paragraph = (value: string) => ({ type: "paragraph", content: [text(value)] });
const cell = (value: string) => ({ type: "tableCell", content: [paragraph(value)] });
const row = (value: string) => ({ type: "tableRow", content: [cell(value), cell(value)] });
const table = (value: string) => ({ type: "table", content: Array.from({ length: 5 }, () => row(value)) });

test("PT/EN preserve the documented ~200 readable words per minute; empty is 0", () => {
  assert.equal(readingMinutesForText("planejamento ".repeat(400), "pt-BR"), 2);
  assert.equal(readingMinutesForText("portfolio ".repeat(401), "en"), 3);
  assert.equal(readingMinutesForText(" …  ", "en"), 0);
});
test("does not count marks, asset metadata or URLs that are not displayed as text", () => {
  assert.equal(estimateReadingTimeMinutes({ type: "doc", content: [
    { type: "image", attrs: { src: "https://example.test/image", alt: "not visual prose ".repeat(1000) } },
    paragraph("um detalhe"),
  ] }, "pt"), 1);
});
test("a realistic Mandarin article with seven tables no longer collapses to 1 minute", () => {
  const phrase = "家庭现金储备并不等同于账面财富。市场下跌时，现金可以支付日常开支，而长期投资可能需要更多时间才能出售。";
  const doc = { type: "doc", content: [
    ...Array.from({ length: 25 }, () => paragraph(phrase)),
    ...Array.from({ length: 7 }, () => table(phrase)),
  ] };
  assert.equal(estimateReadingTimeMinutes(doc, "zh-CN"), Math.ceil(countReadingWords(phrase, "zh") * 95 / 200));
  assert.ok(estimateReadingTimeMinutes(doc, "zh") >= 6);
});
test("Japanese and Thai count phrases with no word-separating spaces", () => {
  const ja = "家計を整理し、予備資金を確保してから投資を始めましょう。";
  const th = "จัดทำงบประมาณและเตรียมเงินสำรองก่อนเริ่มลงทุน";
  assert.ok(readingMinutesForText(ja.repeat(100), "ja") > 1);
  assert.ok(readingMinutesForText(th.repeat(100), "th") > 1);
  assert.ok(countReadingWords(ja, "en") > 1);
});

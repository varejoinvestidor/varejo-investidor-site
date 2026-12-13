import assert from "node:assert/strict";
import test from "node:test";
import { publishedFaqItems } from "./publication-policy";

const base = { n: 1, slug: "fees", category: "fees", priority: true, sensitive: true, q: "Question", a: "Institutional terms" };
const question = { id: "id-1", slug: base.slug, category_id: "fees", position: 3, priority: false, sensitive: true, status: "published" };
const translation = { question_id: question.id, question: "Admin question", answer: "Admin answer", status: "published", needs_review: false };

test("zero published questions never revives bundled content", () => {
  assert.deepEqual(publishedFaqItems([], [], [base]), []);
  for (const status of ["draft", "editorial_review", "legal_review", "approved", "disabled", "archived"]) {
    assert.deepEqual(publishedFaqItems([{ ...question, status }], [translation], [base]), []);
  }
});

test("missing translation can use localized institutional copy only for published questions", () => {
  assert.deepEqual(publishedFaqItems([question], [], [base]), [{ ...base, n: 3, priority: false }]);
  assert.deepEqual(publishedFaqItems([question], [], []), []);
});

test("nonpublished translations and translations flagged for review never fall back", () => {
  for (const status of ["draft", "editorial_review", "legal_review", "approved", "disabled", "archived"]) {
    const rows = [{ ...translation, status }];
    assert.deepEqual(publishedFaqItems([question], rows, [base]), []);
    assert.deepEqual(publishedFaqItems([question], rows, [base], () => true), []);
  }
  assert.deepEqual(publishedFaqItems([question], [{ ...translation, needs_review: true }], [base]), []);
  assert.deepEqual(publishedFaqItems([question], [{ ...translation, needs_review: true }], [base], () => true), []);
});

test("published Admin copy retains priority and question metadata", () => {
  assert.deepEqual(publishedFaqItems([question], [translation], [base]), [
    { ...base, n: 3, priority: false, q: translation.question, a: translation.answer },
  ]);
});

test("Private canonical terms are kept only after publication gates pass", () => {
  assert.deepEqual(publishedFaqItems([question], [translation], [base], () => true), [{ ...base, n: 3, priority: false }]);
  assert.deepEqual(publishedFaqItems([{ ...question, status: "disabled" }], [translation], [base], () => true), []);
});

test("invalid published copy never silently falls back; limit is 600 Unicode characters", () => {
  for (const answer of ["", "   ", "x".repeat(601)]) {
    assert.deepEqual(publishedFaqItems([question], [{ ...translation, answer }], [base]), []);
  }
  assert.equal(publishedFaqItems([question], [{ ...translation, answer: "🐺".repeat(600) }], [base]).length, 1);
});

test("only published, valid questions are returned from a mixed result", () => {
  const disabled = { ...question, id: "id-2", slug: "disabled", status: "disabled" };
  const newQuestion = { ...question, id: "id-3", slug: "new" };
  assert.equal(publishedFaqItems([disabled, question, newQuestion], [translation], [base]).length, 1);
});

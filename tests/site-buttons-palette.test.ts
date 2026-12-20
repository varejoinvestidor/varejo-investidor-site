import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";

const css = readFileSync(new URL("../app/site-buttons.css", import.meta.url), "utf8");
const fields = (selector: string) => {
  const start = css.indexOf(selector + " {");
  assert.ok(start >= 0);
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/--vi-btn-([\w-]+):\s*(#[\da-f]{6});/gi)].map((match) => [match[1], match[2]]));
};
const dark = fields("html[data-site-theme]");
const light = { ...dark, ...fields('html[data-site-theme="light"]') };
const luminance = (color: string) => {
  const channels = color.slice(1).match(/../g)!.map((value) => parseInt(value, 16) / 255).map((value) =>
    value < 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
};
const contrast = (a: string, b: string) => {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

for (const [theme, colors, surfaces] of [
  ["dark", dark, ["#050505", "#0b0b0b", "#161616"]],
  ["light", light, ["#ffffff", "#f6f3ed", "#faf8f5"]],
] as const) {
  test(`public button text and keyboard-focus contrast: ${theme}`, () => {
    for (const variant of ["primary", "secondary", "channel"]) {
      const text = colors[`${variant}-text`];
      assert.ok(contrast(text, colors[variant]) >= 4.5, variant);
      const hover = colors[`${variant}-hover`];
      if (hover) assert.ok(contrast(text, hover) >= 4.5, `${variant}:hover`);
      for (const surface of surfaces) assert.ok(contrast(colors[`${variant}-border`], surface) >= 3, `${variant}:border/${surface}`);
    }
    assert.ok(contrast(colors.focus, colors["focus-inner"]) >= 3);
  });
}

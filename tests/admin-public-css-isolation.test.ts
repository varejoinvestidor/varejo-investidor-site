import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import postcss, { type Rule } from "postcss";

const css = (path: string) => postcss.parse(readFileSync(path, "utf8"));
const guard = ":where(:root:not(:has(.admin-shell)))";
const self = ":where(:not(:has(.admin-shell)))";
const isolated = (selector: string) => selector.includes(guard) || selector.includes(self);
function mediaRule(rule: Rule) {
  return rule.parent?.type === "atrule" && rule.parent.name === "media";
}
function isKeyframe(rule: Rule) {
  return rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name);
}

test("public mobile main, sections, headings and general copy cannot override Admin", () => {
  let matched = 0;
  css("app/globals.css").walkRules(rule => {
    if (!mediaRule(rule)) return;
    for (const selector of rule.selectors) {
      const original = selector.replace(guard + " ", "").replace(self, "").trim();
      if (/^(?:main(?:$|\s|>),?|section(?:$|\[|\s)|h[123](?:$|\s)|p(?:$|\s|\.)|li(?:$|\s)|\.bg-(?:white|paper)(?:$|\\\/)|article\[class)/.test(original)) {
        matched++;
        assert.ok(isolated(selector), selector);
      }
    }
  });
  assert.ok(matched >= 12);
});

test("public mobile-system and site-theme rules are isolated without specificity increases", () => {
  for (const path of ["app/mobile-system.css", "app/site-theme.css"]) {
    let matched = 0;
    css(path).walkRules(rule => {
      if (isKeyframe(rule)) return;
      for (const selector of rule.selectors) {
        matched++;
        assert.ok(isolated(selector), path + ": " + selector);
      }
    });
    assert.ok(matched > 50);
  }
});

test("public institutional padding remains scoped and Admin owns only the outer theme canvas", () => {
  let matched = 0;
  css("app/institutional.css").walkRules(rule => {
    for (const selector of rule.selectors) {
      if (selector.replace(guard + " ", "").trim() === "main") {
        matched++;
        assert.ok(isolated(selector));
      }
    }
  });
  assert.ok(matched > 0);
  const admin = readFileSync("app/admin/admin.css", "utf8");
  assert.match(admin, /:root:has\(\.admin-shell\[data-admin-theme="light"\]\) body \{\s*background: #ece7de !important/);
  assert.match(admin, /:root:has\(\.admin-shell\[data-admin-theme="dark"\]\) body \{\s*background: #030303 !important/);
});

test("both Admin themes keep WCAG AA contrast for canvas and navigation", () => {
  const palettes: Record<string, Record<string, string>> = { dark: {}, light: {} };
  css("app/admin/admin.css").walkRules(rule => {
    const theme = rule.selector === ".admin-shell" ? "dark"
      : rule.selector === '.admin-shell[data-admin-theme="light"]' ? "light" : null;
    if (!theme) return;
    rule.walkDecls(/^--admin-ws-/, declaration => { palettes[theme][declaration.prop] = declaration.value; });
  });
  const luminance = (hex: string) => {
    assert.match(hex, /^#[a-f0-9]{6}$/i);
    const rgb = hex.slice(1).match(/../g)!.map(value => {
      const c = parseInt(value, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const contrast = (foreground: string, background: string) => {
    const a = luminance(foreground), b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  for (const [theme, p] of Object.entries(palettes)) {
    assert.ok(contrast(p["--admin-ws-muted"], p["--admin-ws-bg-soft"]) >= 4.5, theme + " inactive");
    assert.ok(contrast(p["--admin-ws-on-accent"], p["--admin-ws-accent"]) >= 4.5, theme + " active");
  }
  assert.ok(contrast("#12100c", "#ece7de") >= 4.5);
  assert.ok(contrast("#fbfaf7", "#030303") >= 4.5);
});

import { expect, test, type Page } from "@playwright/test";

async function checkBounds(page: Page) {
  const report = page.locator("#historico-resultados");
  await expect(report.locator("[data-report-chart]")).toHaveCount(4);
  const failures = await report.evaluate((section) => {
    const rootWidth = document.documentElement.clientWidth;
    const output: string[] = [];
    if (document.documentElement.scrollWidth > rootWidth + 1 || document.body.scrollWidth > rootWidth + 1) output.push("document");
    for (const target of Array.from(section.querySelectorAll<HTMLElement>("[data-report-chart], [data-report-selected-year], [data-report-selected-month], [data-report-month-grid], [data-report-chart=donut] li"))) {
      if (target.getClientRects().length === 0) continue;
      const box = target.getBoundingClientRect();
      if (box.left < -1 || box.right > rootWidth + 1 || target.scrollWidth > target.clientWidth + 1) {
        output.push(`${target.outerHTML.slice(0, 80)} left=${box.left} right=${box.right} scroll=${target.scrollWidth} client=${target.clientWidth}`);
      }
    }
    return output;
  });
  expect(failures).toEqual([]);
}

const variants = [
  { path: "/relatorio-elite", width: 320, theme: "light", lang: "pt-BR" },
  { path: "/relatorio-elite", width: 390, theme: "light", lang: "pt-BR" },
  { path: "/relatorio-elite", width: 430, theme: "dark", lang: "pt-BR" },
  { path: "/relatorio-elite", width: 1600, theme: "dark", lang: "pt-BR" },
  { path: "/elite-report", width: 390, theme: "dark", lang: "en" },
  { path: "/ar/elite-report", width: 390, theme: "light", lang: "ar" },
  { path: "/sinais", width: 320, theme: "light", lang: "pt-BR" },
  { path: "/sinais", width: 390, theme: "light", lang: "pt-BR" },
  { path: "/sinais", width: 430, theme: "dark", lang: "pt-BR" },
  { path: "/sinais", width: 1600, theme: "dark", lang: "pt-BR" },
] as const;

for (const { path, width, theme, lang } of variants) {
  test(`Elite report metrics fit ${path} at ${width}px (${theme})`, async ({ page, context, baseURL }, info) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.addInitScript(({ theme, locale }) => {
      localStorage.setItem("varejo_language", locale);
      localStorage.setItem("varejo_site_theme", theme);
    }, { theme, locale: lang === "pt-BR" ? "pt" : lang });
    await page.route("**/api/**", (route) => route.abort());
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
    const response = await page.goto(`${path}#historico-resultados`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    const report = page.locator("#historico-resultados");
    await expect(report).toBeVisible();
    if (lang === "ar") {
      // The existing localized report rewrite serves the English report body.
      // Exercise RTL sizing explicitly without changing routing in this fix.
      await page.locator("main.elite-report-page").evaluate((element) => element.setAttribute("dir", "rtl"));
    }
    await checkBounds(page);
    if (path !== "/sinais" && lang !== "ar") {
      await expect(page.locator("main.elite-report-page")).toHaveAttribute("lang", lang);
      await expect(page.locator("main.elite-report-page")).toHaveAttribute("dir", "ltr");
    }

    const annual = report.locator("[data-report-chart=annual]");
    const button = annual.getByRole("button", { name: /^2018:/ });
    await expect(button).toHaveAttribute("title", /^2018:/);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(report.locator("[data-report-selected-year] h3")).toHaveText("2018");

    const calendar = report.locator("[data-report-chart=monthly]");
    const monthlyGrid = calendar.locator("[data-report-month-grid]");
    if (width < 1536) {
      await expect(monthlyGrid.locator(":scope > *")).toHaveCount(12);
      await expect(calendar.getByRole("combobox")).toHaveValue("2018");
      await calendar.getByRole("combobox").selectOption("2024");
      await expect(report.locator("[data-report-selected-year] h3")).toHaveText("2024");
      await calendar.getByRole("combobox").selectOption("2018");
    } else {
      await expect(monthlyGrid).toBeHidden();
    }

    const august = calendar.getByRole("button", { name: lang === "pt-BR" ? /^agosto 2018:/ : lang === "en" ? /^August 2018:/ : /2018:/i }).first();
    await august.focus();
    await page.keyboard.press("Enter");
    await expect(august).toHaveAttribute("aria-pressed", "true");
    const selected = report.locator("[data-report-selected-month]");
    await expect(selected.locator("h3")).toContainText("2018");
    await expect(selected.getByRole("link")).toHaveAttribute("href", /historico|relatorio-elite/);
    await checkBounds(page);
    if (path === "/relatorio-elite" && (width === 390 || width === 1600)) {
      await calendar.screenshot({ path: info.outputPath(`calendar-${width}-${theme}.png`) });
      await report.locator(".elite-report-dashboard-grid").screenshot({ path: info.outputPath(`charts-${width}-${theme}.png`) });
    }
  });
}

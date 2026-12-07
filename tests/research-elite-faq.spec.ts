import { expect, test } from "@playwright/test";

for (const [theme, width] of [["light", 375], ["dark", 1280]] as const) {
  test(`Research PT-BR renders 40 questions without a FAQ API: ${theme}`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem("varejo_language", "pt");
      localStorage.setItem("varejo_site_theme", selectedTheme);
    }, theme);
    await page.route("**/api/**", (route) => route.abort());
    const response = await page.goto("/sinais#elite-faq", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    const faq = page.locator("#elite-faq");
    await expect(faq.getByRole("heading", { name: "Perguntas frequentes", exact: true })).toBeVisible();
    await expect(faq.locator("details")).toHaveCount(40);
    await expect(faq.getByRole("status")).toHaveText("40 perguntas encontradas");
    await expect(faq.getByRole("link", { name: "Relatório histórico" })).toHaveAttribute("href", "/relatorio-elite");
    await expect(faq.getByRole("link", { name: "Ver planos do Elite" })).toHaveAttribute("href", "#elite-packages");
    await expect(faq.getByRole("link", { name: "Conhecer o canal Lobo" })).toHaveAttribute("href", /whatsapp\.com/);
    expect(await faq.evaluate((element) => element.scrollWidth <= element.clientWidth + 2)).toBe(true);

    await faq.getByRole("button", { name: "Assinatura e acesso" }).click();
    await expect(faq.locator("details")).toHaveCount(3);
    const box = faq.getByRole("searchbox", { name: "Buscar perguntas" });
    await box.fill("reembolso");
    const item = faq.locator("details").filter({ hasText: "Como funcionam o cancelamento" });
    await expect(item).toHaveCount(1);
    await item.locator("summary").click();
    await expect(item).toHaveAttribute("open", "");
    await expect(item).toContainText("Cancelar renovação futura e solicitar reembolso");
    await box.fill("texto que não existe 846274");
    await expect(faq.getByText("Nenhuma pergunta encontrada.", { exact: false })).toBeVisible();
  });
}

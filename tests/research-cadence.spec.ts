import { expect, test } from "@playwright/test";

test("Research FAQ describes the normal signal cadence and Brasília windows", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("Missing Playwright baseURL");
  await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
  await page.setViewportSize({ width: 375, height: 850 });
  await page.addInitScript(() => localStorage.setItem("varejo_language", "pt"));
  const response = await page.goto("/sinais#elite-faq", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);

  const faq = page.locator("#elite-faq");
  const count = faq.locator("details").filter({ hasText: "Quantos sinais são enviados por dia?" });
  await count.locator("summary").click();
  await expect(count).toHaveAttribute("open", "");
  await expect(count).toContainText("1 a 3 sinais por dia de operação");
  await expect(count).toContainText("praticamente todo o ano");
  await expect(count).toContainText("alguns dias podem não ter envio");
  const hours = faq.locator("details").filter({ hasText: "Em quais horários os sinais são enviados?" });
  await hours.locator("summary").click();
  await expect(hours).toHaveAttribute("open", "");
  await expect(hours).toContainText("8h às 15h e das 21h à meia-noite, no horário de Brasília");
  await expect(hours).toContainText("não têm horário fixo");
  await expect(page.getByText("Normalmente 1 a 3 sinais por dia de operação", { exact: true })).toHaveCount(2);
});

for (const [path, cadence, oldCadence] of [
  ["/en/sinais", "Typically 1 to 3 signals per trading day", "2 to 5 signals per day"],
  ["/es/sinais", "Habitualmente, de 1 a 3 señales por día de operación", "2 a 5 señales por día"],
  ["/hi/sinais", "आमतौर पर हर कारोबारी दिन 1 से 3 सिग्नल", "दिन में 2–5 सिग्नल"],
] as const) {
  test(`Research copy and paid tier agree on cadence for ${path}`, async ({ request }) => {
    const response = await request.get(path, { headers: { "user-agent": "Googlebot" }, maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const html = await response.text();
    const visibleHtml = html.split("<script").join("\n<script").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
    expect(visibleHtml.split(cadence)).toHaveLength(3);
    expect(visibleHtml).not.toContain(oldCadence);
  });
}

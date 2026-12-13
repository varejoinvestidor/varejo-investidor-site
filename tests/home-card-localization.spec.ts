import { expect, test } from "@playwright/test";

const headings = {
  fr: ["Quatre étapes pour évoluer financièrement", "Un cadre construit depuis 2018", "Notre méthode commence par la formation."],
  de: ["Vier Schritte der finanziellen Entwicklung", "Seit 2018 aufgebaut", "Unsere Methode beginnt mit Bildung."],
  it: ["Quattro tappe di crescita finanziaria", "Una struttura costruita dal 2018", "Il nostro metodo parte dalla formazione."],
  ar: ["أربع مراحل للتطور المالي", "منظومة نبنيها منذ 2018", "منهجنا يبدأ بالتعلّم."],
  fa: ["چهار مرحله برای پیشرفت مالی", "ساختاری که از سال ۲۰۱۸ شکل گرفته است", "روش ما با یادگیری آغاز می‌شود."],
  hi: ["वित्तीय विकास की चार सीढ़ियाँ", "2018 से विकसित होती व्यवस्था", "हमारी पद्धति सीखने से शुरू होती है।"],
  ur: ["مالی ترقی کے چار مرحلے", "2018 سے قائم ہوتا ہوا نظام", "ہمارا طریقہ سیکھنے سے شروع ہوتا ہے۔"],
  bn: ["আর্থিক উন্নতির চার ধাপ", "২০১৮ সাল থেকে গড়ে ওঠা কাঠামো", "আমাদের পদ্ধতির শুরু শেখা দিয়ে।"],
  tr: ["Dört adımda finansal gelişim", "2018’den beri büyüyen bir yapı", "Yöntemimiz eğitimle başlar."],
  ru: ["Четыре этапа финансового развития", "Развиваемся с 2018 года", "Наша методика начинается с обучения."],
  id: ["Empat tahap perkembangan finansial", "Dibangun sejak 2018", "Metode kami dimulai dari pendidikan."],
  vi: ["Bốn bước phát triển tài chính", "Được xây dựng từ năm 2018", "Phương pháp của chúng tôi bắt đầu từ giáo dục."],
  th: ["พัฒนาการเงินใน 4 ขั้น", "พัฒนามาตั้งแต่ปี 2018", "แนวทางของเราเริ่มต้นที่การเรียนรู้"],
  fil: ["Apat na yugto ng pag-unlad sa pananalapi", "Itinataguyod mula noong 2018", "Nagsisimula sa pag-aaral ang aming pamamaraan."],
  zh: ["财务成长的四个阶段", "自 2018 年起持续建设", "我们的方法从学习开始。"],
  ja: ["資産形成の4つのステップ", "2018年から築いてきた基盤", "私たちの方法は学びから始まります。"],
  ko: ["재무 성장을 위한 네 단계", "2018년부터 구축해 온 기반", "우리의 방법은 배움에서 시작합니다."],
  pl: ["Cztery etapy rozwoju finansowego", "Budujemy tę strukturę od 2018 roku", "Nasza metoda zaczyna się od edukacji."],
  he: ["ארבעה שלבים של התפתחות פיננסית", "תשתית שנבנית מאז 2018", "השיטה שלנו מתחילה בלמידה."],
} as const;

for (const [locale, [journeyTitle, authorityTitle, educationTitle]] of Object.entries(headings)) {
  test(`home cards and actions use the selected language: ${locale}`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.route("**/api/**", (route) => route.abort());
    const response = await page.goto(`/${locale}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const heading = (name: string) => page.getByRole("heading", { name, exact: true });
    await expect(heading(journeyTitle)).toBeAttached();
    await expect(heading(authorityTitle)).toBeAttached();
    await expect(heading(educationTitle)).toBeAttached();

    const cardGroup = (title: string) => heading(title).locator("xpath=ancestor::section[1]");
    const journey = cardGroup(journeyTitle);
    await expect(journey.locator(".level-card h3")).toHaveText(["Formiga", "Elite", "Select", "Private"]);
    await expect(journey.locator(".level-card").nth(0)).toHaveAttribute("href", /whatsapp\.com/);
    await expect(journey.locator(".level-card").nth(1)).toHaveAttribute("href", new RegExp(`/${locale}/sinais$`));
    await expect(journey.locator(".level-card").nth(2)).toHaveAttribute("href", new RegExp(`/${locale}/select$`));
    await expect(journey.locator(".level-card").nth(3)).toHaveAttribute("href", new RegExp(`/${locale}/private$`));
    await expect(cardGroup(authorityTitle).locator("article")).toHaveCount(5);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const clipped = await journey.locator(".level-card :is(h3, p, span)").evaluateAll((items) =>
      items.filter((item) => item.scrollWidth > item.clientWidth + 2).map((item) => item.textContent),
    );
    expect(clipped).toEqual([]);
    await expect(cardGroup(educationTitle).locator("a").first()).toHaveAttribute("href", new RegExp(`/${locale}/educacaoimport { expect, test } from "@playwright/test";

const headings = {
  fr: ["Quatre étapes pour évoluer financièrement", "Un cadre construit depuis 2018", "Notre méthode commence par la formation."],
  de: ["Vier Schritte der finanziellen Entwicklung", "Seit 2018 aufgebaut", "Unsere Methode beginnt mit Bildung."],
  it: ["Quattro tappe di crescita finanziaria", "Una struttura costruita dal 2018", "Il nostro metodo parte dalla formazione."],
  ar: ["أربع مراحل للتطور المالي", "منظومة نبنيها منذ 2018", "منهجنا يبدأ بالتعلّم."],
  fa: ["چهار مرحله برای پیشرفت مالی", "ساختاری که از سال ۲۰۱۸ شکل گرفته است", "روش ما با یادگیری آغاز می‌شود."],
  hi: ["वित्तीय विकास की चार सीढ़ियाँ", "2018 से विकसित होती व्यवस्था", "हमारी पद्धति सीखने से शुरू होती है।"],
  ur: ["مالی ترقی کے چار مرحلے", "2018 سے قائم ہوتا ہوا نظام", "ہمارا طریقہ سیکھنے سے شروع ہوتا ہے۔"],
  bn: ["আর্থিক উন্নতির চার ধাপ", "২০১৮ সাল থেকে গড়ে ওঠা কাঠামো", "আমাদের পদ্ধতির শুরু শেখা দিয়ে।"],
  tr: ["Dört adımda finansal gelişim", "2018’den beri büyüyen bir yapı", "Yöntemimiz eğitimle başlar."],
  ru: ["Четыре этапа финансового развития", "Развиваемся с 2018 года", "Наша методика начинается с обучения."],
  id: ["Empat tahap perkembangan finansial", "Dibangun sejak 2018", "Metode kami dimulai dari pendidikan."],
  vi: ["Bốn bước phát triển tài chính", "Được xây dựng từ năm 2018", "Phương pháp của chúng tôi bắt đầu từ giáo dục."],
  th: ["พัฒนาการเงินใน 4 ขั้น", "พัฒนามาตั้งแต่ปี 2018", "แนวทางของเราเริ่มต้นที่การเรียนรู้"],
  fil: ["Apat na yugto ng pag-unlad sa pananalapi", "Itinataguyod mula noong 2018", "Nagsisimula sa pag-aaral ang aming pamamaraan."],
  zh: ["财务成长的四个阶段", "自 2018 年起持续建设", "我们的方法从学习开始。"],
  ja: ["資産形成の4つのステップ", "2018年から築いてきた基盤", "私たちの方法は学びから始まります。"],
  ko: ["재무 성장을 위한 네 단계", "2018년부터 구축해 온 기반", "우리의 방법은 배움에서 시작합니다."],
  pl: ["Cztery etapy rozwoju finansowego", "Budujemy tę strukturę od 2018 roku", "Nasza metoda zaczyna się od edukacji."],
  he: ["ארבעה שלבים של התפתחות פיננסית", "תשתית שנבנית מאז 2018", "השיטה שלנו מתחילה בלמידה."],
} as const;

for (const [locale, [journeyTitle, authorityTitle, educationTitle]] of Object.entries(headings)) {
  test(`home cards and actions use the selected language: ${locale}`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.route("**/api/**", (route) => route.abort());
    const response = await page.goto(`/${locale}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const heading = (name: string) => page.getByRole("heading", { name, exact: true });
    await expect(heading(journeyTitle)).toBeAttached();
    await expect(heading(authorityTitle)).toBeAttached();
    await expect(heading(educationTitle)).toBeAttached();

    const cardGroup = (title: string) => heading(title).locator("xpath=ancestor::section[1]");
    const journey = cardGroup(journeyTitle);
    await expect(journey.locator(".level-card h3")).toHaveText(["Formiga", "Elite", "Select", "Private"]);
    await expect(journey.locator(".level-card").nth(0)).toHaveAttribute("href", /whatsapp\.com/);
    await expect(journey.locator(".level-card").nth(1)).toHaveAttribute("href", new RegExp(`/${locale}/sinais$`));
    await expect(journey.locator(".level-card").nth(2)).toHaveAttribute("href", new RegExp(`/${locale}/select$`));
    await expect(journey.locator(".level-card").nth(3)).toHaveAttribute("href", new RegExp(`/${locale}/private$`));
    await expect(cardGroup(authorityTitle).locator("article")).toHaveCount(5);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const clipped = await journey.locator(".level-card :is(h3, p, span)").evaluateAll((items) =>
      items.filter((item) => item.scrollWidth > item.clientWidth + 2).map((item) => item.textContent),
    );
    expect(clipped).toEqual([]);
));
    const profiles = cardGroup(educationTitle).locator("[data-investor-profile-links] a");
    await expect(profiles).toHaveCount(3);
    for (const [index, level] of ["formiga", "lobo", "harpia"].entries()) {
      await expect(profiles.nth(index)).toHaveAttribute("href", new RegExp(`/${locale}/nivel-${level}import { expect, test } from "@playwright/test";

const headings = {
  fr: ["Quatre étapes pour évoluer financièrement", "Un cadre construit depuis 2018", "Notre méthode commence par la formation."],
  de: ["Vier Schritte der finanziellen Entwicklung", "Seit 2018 aufgebaut", "Unsere Methode beginnt mit Bildung."],
  it: ["Quattro tappe di crescita finanziaria", "Una struttura costruita dal 2018", "Il nostro metodo parte dalla formazione."],
  ar: ["أربع مراحل للتطور المالي", "منظومة نبنيها منذ 2018", "منهجنا يبدأ بالتعلّم."],
  fa: ["چهار مرحله برای پیشرفت مالی", "ساختاری که از سال ۲۰۱۸ شکل گرفته است", "روش ما با یادگیری آغاز می‌شود."],
  hi: ["वित्तीय विकास की चार सीढ़ियाँ", "2018 से विकसित होती व्यवस्था", "हमारी पद्धति सीखने से शुरू होती है।"],
  ur: ["مالی ترقی کے چار مرحلے", "2018 سے قائم ہوتا ہوا نظام", "ہمارا طریقہ سیکھنے سے شروع ہوتا ہے۔"],
  bn: ["আর্থিক উন্নতির চার ধাপ", "২০১৮ সাল থেকে গড়ে ওঠা কাঠামো", "আমাদের পদ্ধতির শুরু শেখা দিয়ে।"],
  tr: ["Dört adımda finansal gelişim", "2018’den beri büyüyen bir yapı", "Yöntemimiz eğitimle başlar."],
  ru: ["Четыре этапа финансового развития", "Развиваемся с 2018 года", "Наша методика начинается с обучения."],
  id: ["Empat tahap perkembangan finansial", "Dibangun sejak 2018", "Metode kami dimulai dari pendidikan."],
  vi: ["Bốn bước phát triển tài chính", "Được xây dựng từ năm 2018", "Phương pháp của chúng tôi bắt đầu từ giáo dục."],
  th: ["พัฒนาการเงินใน 4 ขั้น", "พัฒนามาตั้งแต่ปี 2018", "แนวทางของเราเริ่มต้นที่การเรียนรู้"],
  fil: ["Apat na yugto ng pag-unlad sa pananalapi", "Itinataguyod mula noong 2018", "Nagsisimula sa pag-aaral ang aming pamamaraan."],
  zh: ["财务成长的四个阶段", "自 2018 年起持续建设", "我们的方法从学习开始。"],
  ja: ["資産形成の4つのステップ", "2018年から築いてきた基盤", "私たちの方法は学びから始まります。"],
  ko: ["재무 성장을 위한 네 단계", "2018년부터 구축해 온 기반", "우리의 방법은 배움에서 시작합니다."],
  pl: ["Cztery etapy rozwoju finansowego", "Budujemy tę strukturę od 2018 roku", "Nasza metoda zaczyna się od edukacji."],
  he: ["ארבעה שלבים של התפתחות פיננסית", "תשתית שנבנית מאז 2018", "השיטה שלנו מתחילה בלמידה."],
} as const;

for (const [locale, [journeyTitle, authorityTitle, educationTitle]] of Object.entries(headings)) {
  test(`home cards and actions use the selected language: ${locale}`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("Missing Playwright baseURL");
    await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL }]);
    await page.route("**/api/**", (route) => route.abort());
    const response = await page.goto(`/${locale}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const heading = (name: string) => page.getByRole("heading", { name, exact: true });
    await expect(heading(journeyTitle)).toBeAttached();
    await expect(heading(authorityTitle)).toBeAttached();
    await expect(heading(educationTitle)).toBeAttached();

    const cardGroup = (title: string) => heading(title).locator("xpath=ancestor::section[1]");
    const journey = cardGroup(journeyTitle);
    await expect(journey.locator(".level-card h3")).toHaveText(["Formiga", "Elite", "Select", "Private"]);
    await expect(journey.locator(".level-card").nth(0)).toHaveAttribute("href", /whatsapp\.com/);
    await expect(journey.locator(".level-card").nth(1)).toHaveAttribute("href", new RegExp(`/${locale}/sinais$`));
    await expect(journey.locator(".level-card").nth(2)).toHaveAttribute("href", new RegExp(`/${locale}/select$`));
    await expect(journey.locator(".level-card").nth(3)).toHaveAttribute("href", new RegExp(`/${locale}/private$`));
    await expect(cardGroup(authorityTitle).locator("article")).toHaveCount(5);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const clipped = await journey.locator(".level-card :is(h3, p, span)").evaluateAll((items) =>
      items.filter((item) => item.scrollWidth > item.clientWidth + 2).map((item) => item.textContent),
    );
    expect(clipped).toEqual([]);
));
    }

    for (const title of [journeyTitle, authorityTitle, educationTitle]) {
      await expect(cardGroup(title)).not.toContainText(/WEALTH JOURNEY|Starting point|Evolving investors|Explore (Elite|Select|Private)|signals sent|Structured education|Wealth support|View Formation/i);
    }
    if (["ar", "fa", "ur", "he"].includes(locale)) await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });
}

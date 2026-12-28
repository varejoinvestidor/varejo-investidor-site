// Run: node scripts/test-signals-conversion.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

export function testSignalsConversion(read, check) {
  let checks = 0;
  function verify(condition, label) {
    check(Boolean(condition), label);
    checks++;
  }
  const page = read("app/signals/page.tsx");
  const shared = read("src/components/SiteSections.tsx");
  const copy = read("src/data/signalsResearchCopy.ts");
  const native = read("src/data/signalsPublicRolloutCopy.ts");
  const priceModule = read("src/data/signalsInternationalPricing.ts");
  const ref = read("src/data/eliteLastlinkPricingPt.ts");
  const localeModule = read("src/i18n/locales.ts");
  const channels = read("src/data/whatsappChannels.ts");
  const nativeWidgets = read("app/signals/NativeSignalsWidgets.tsx");
  const labelSource = read("src/data/signalsInterfaceCopy.ts");
  const phone = read("src/components/signals/WhatsAppPhoneSignal3D.tsx");
  const demo = read("src/components/signals/WhatsAppSignalDemo.tsx");
  const gallery = read("src/components/elite/ResearchPrintGallery.tsx");
  const brokerBanner = read("src/components/ForexBrokerBannerWide.tsx");
  const locales = [...localeModule.match(/export const SUPPORTED_LOCALES = \[([\s\S]*?)\] as const;/)[1].matchAll(/"([a-z]+)"/g)].map(m => m[1]);
  const priceAmounts = [...ref.matchAll(/\{ months: (\d+),[^\n]*?usd: (\d+) \}/g)].map(m => [Number(m[1]), Number(m[2])]);
  verify(JSON.stringify(priceAmounts) === JSON.stringify([[1, 30], [3, 80], [6, 145], [12, 240]]), "Official checkout periods and USD amounts");
  verify(locales.length === 24 && new Set(locales).size === 24, "24 distinct supported website locales");

  const uiLabels = Object.fromEntries([...labelSource.matchAll(/^  ([a-z]+): (\[[^\n]+\]),$/gm)].map(m => [m[1], JSON.parse(m[2])]));
  verify(Object.keys(uiLabels).length === 24, "UI labels cover all 24 locales");
  const matrix = Object.fromEntries([...priceModule.matchAll(/^  ([a-z]+): (\[[^\n]+\]),$/gm)].map(m => [m[1], JSON.parse(m[2])]));
  const channelMap = Object.fromEntries([...channels.matchAll(/^  ([a-z]+|"pt-pt"): \{\n    formiga: "([^"]+)",\n    lobo: "([^"]+)",\n  \},$/gm)].map(m => [m[1].replaceAll('"', ""), { formiga: m[2], lobo: m[3] }]));
  verify(Object.keys(matrix).length === 21, "21 established non-PT price label entries");
  verify(Object.keys(channelMap).length === 23, "22 official channel languages plus PT-PT alias");
  const urlPattern = /^https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+$/;
  verify(JSON.stringify(channelMap.pt) === JSON.stringify(channelMap["pt-pt"]), "PT-BR/PT-PT share a channel");
  const officialLinkSets = { formiga: new Set(), lobo: new Set() };
  const priceExpected = ["US$ 30", "US$ 80", "US$ 145", "US$ 240"];
  const results = [];

  for (const locale of locales) {
    const ui = uiLabels[locale];
    verify(ui?.length === 4 && ui.every((group, i) => group.length === [3, 11, 3, 4][i] && group.every(Boolean)), locale + " all 21 ticket, visual, gallery and broker labels");
    const isNative = locale === "uk" || locale === "ms";
    if (isNative) {
      const blockStart = native.indexOf('  "' + locale + '": {');
      verify(blockStart >= 0, locale + " native copy exists");
      const block = native.slice(blockStart);
      const nativeSelect = block.match(/"select": \{\s*"title": ("(?:[^"\\]|\\.)*")/);
      const nativeTitle = JSON.parse(nativeSelect[1]);
      verify(!nativeTitle.includes("R$") && /50\s?000|50,000/.test(nativeTitle), locale + " localized USD 50,000 minimum");
      const rows = JSON.parse(block.match(/"prices": (\[[\s\S]*?\n    \]),/)[1]);
      verify(JSON.stringify(rows.map(row => row[1])) === JSON.stringify(priceExpected), locale + " native plan price order");
      verify(rows.every(row => row[0] && row[2] === ""), locale + " native plan labels");
      verify(!channelMap[locale], locale + " no unverified WA locale");
      results.push({ locale, channel: "hidden", price: "USD", min: "USD 50k" });
      continue;
    }
    const localChannels = channelMap[locale];
    verify(localChannels && urlPattern.test(localChannels.lobo) && urlPattern.test(localChannels.formiga), locale + " official URLs exist");
    verify(localChannels.lobo !== localChannels.formiga, locale + " Formiga and Lobo differ");
    for (const level of ["formiga", "lobo"]) {
      verify(!officialLinkSets[level].has(localChannels[level]), locale + " " + level + " URL unique");
      officialLinkSets[level].add(localChannels[level]);
    }
    if (locale === "pt") {
      verify(copy.includes('title: "Já possui patrimônio acima de R$ 250 mil?"'), "PT minimum remains BRL");
      verify(page.includes("<ElitePaymentCards isPt />"), "PT original payment cards remain");
      results.push({ locale, channel: "mapped", price: "PT cards", min: "BRL 250k" });
      continue;
    }

    const titleMatch = copy.match(new RegExp("\\n  " + locale + ': \\{\\n    title: ("(?:[^"\\\\]|\\\\.)*")'));
    verify(Boolean(titleMatch), locale + " select localized entry");
    const title = JSON.parse(titleMatch[1]);
    verify(!title.includes("R$") && !/250[.,\s]?000/.test(title), locale + " no BRL minimum");
    const displayAmount = title.replaceAll("۵","5").replaceAll("۰","0").replaceAll("৫","5").replaceAll("০","0");
    verify(/50[.,\s٬]?000|5万|5만/.test(displayAmount), locale + " USD minimum number");
    const labels = matrix[locale];
    verify(Array.isArray(labels) && labels.length === 4 && labels.every(Boolean) && new Set(labels).size === 4, locale + " four distinct localized periods");
    verify(!labels.some(label => /MENSAL|TRIMESTRAL|SEMESTRAL|ANUAL/.test(label)) || ["es"].includes(locale), locale + " no accidental PT fallback");
    results.push({ locale, channel: "mapped", price: "USD", min: "USD 50k" });
  }

  verify(JSON.stringify(matrix.ja) === JSON.stringify(["月額","3か月","6か月","年額"]), "Japanese plan periods in Japanese");
  verify(JSON.stringify(matrix.ur) === JSON.stringify(["ماہانہ","۳ ماہ","۶ ماہ","سالانہ"]), "Urdu plan periods in Urdu");
  verify(officialLinkSets.formiga.size === 22 && officialLinkSets.lobo.size === 22, "22 independent channel URL pairs");
  verify(![...officialLinkSets.lobo].some(url => officialLinkSets.formiga.has(url)), "No Lobo channel reused as Formiga");
  verify((page.match(/href=\{freeSignalsTestUrl\}/g) || []).length === 3, "All three direct Lobo anchors use canonical signal URL");
  verify(!page.includes("href={native ? nativeLoboHref : isPt ? freeSignalsTestUrl : t.freeChannel.link}"), "Formiga no longer in Lobo-level CTA");
  verify(page.includes('const freeSignalsTestUrl = native ? nativeLoboHref ?? "" : getLoboChannelUrlWithFallback(locale);'), "Existing locale-specific Lobo resolver retained");
  verify((page.match(/\{\(!native \|\| nativeLoboHref\) && <a/g) || []).length === 2, "Native channels without exact URL remain hidden");
  verify(nativeWidgets.includes("channelLocale === locale ? exactChannels[channelLocale]?.lobo : undefined;"), "Native Lobo uses exact-locale verified destination only");
  verify(page.includes("whatsappHref={freeSignalsTestUrl} whatsappLabel={signalPageCopy?.freeButton"), "Signal example link label follows the Lobo destination");
  verify(shared.includes("{whatsappLabel ?? t.signalExample.cta}"), "Other callers retain their existing example label");
  verify(page.includes("href={getFormigaChannelUrl(locale, t.freeChannel.link)}"), "Separate Formiga CTA uses localized official channel");
  verify(page.includes("href={getElitePlanHref(locale, index)}"), "Existing Stripe checkout function and plan ordering untouched");
  verify(page.includes("const displayPrices: string[][] = native ? native.prices : getInternationalSignalPrices(locale);"), "Native prices retained and fallback international USD");
  verify(priceModule.includes("?? internationalSignalPeriodLabels.en;") && priceModule.includes("ELITE_PRICE_REFERENCE.map"), "Unknown-locale fallback does not use BRL");
  verify((copy.match(/R\$/g) || []).length === 1 && !native.includes("R$"), "BRL only in PT Select heading");
  verify(shared.includes("getSignalInterfaceCopy(t.locale)[0]"), "Signal example badge uses locale");
  verify(shared.includes("locale={t.locale}") && shared.includes("locale={locale}"), "Locale forwarded to both signal visuals");
  verify(phone.includes("getSignalInterfaceCopy(locale)") && !phone.includes(">Mensagem<") && !phone.includes(">Gold vs US Dollar<"), "No unconditional Portuguese/English label in signal visual");
  verify(demo.includes("locale={locale}") && demo.includes("{dailyChart}"), "Animation and daily chart use locale");
  verify(gallery.includes("getSignalInterfaceCopy(locale)[2]"), "Gallery controls use locale");
  verify(shared.includes("getSignalInterfaceCopy(locale)[3]"), "Broker indicators use locale");
  verify(brokerBanner.includes("अपना खाता खोलें") && brokerBanner.includes("افتح حسابك") && brokerBanner.includes("aria-label={ariaLabel}"), "Hindi/Arabic broker CTA and accessible labels localized");
  verify(uiLabels.ur[0][0] === "سگنل کی مثال" && uiLabels.ur[1][2] === "سگنل" && uiLabels.ur[2][2] === "بند کریں", "Urdu visual labels in Urdu");
  return { checks, locales: results };
}

const result = testSignalsConversion(path => readFileSync(path, "utf8"), assert);
console.table(result.locales);
console.log("PASS: " + result.checks + " checks / " + result.locales.length + " locales");

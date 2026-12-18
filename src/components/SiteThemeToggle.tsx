"use client";

import type { Locale } from "../i18n";
import { useSiteThemeState } from "../theme/SiteThemeBoot";
import type { SiteThemePreference } from "../theme/siteTheme";

const OPTIONS: SiteThemePreference[] = ["system", "light", "dark"];

const LABELS: Record<string, Record<SiteThemePreference, string>> = {
  pt: { system: "Sistema", light: "Claro", dark: "Escuro" },
  en: { system: "System", light: "Light", dark: "Dark" },
  es: { system: "Sistema", light: "Claro", dark: "Oscuro" },
  fr: { system: "Système", light: "Clair", dark: "Sombre" },
  de: { system: "System", light: "Hell", dark: "Dunkel" },
  it: { system: "Sistema", light: "Chiaro", dark: "Scuro" },
  ar: { system: "النظام", light: "فاتح", dark: "داكن" },
  fa: { system: "سیستم", light: "روشن", dark: "تیره" },
  hi: { system: "सिस्टम", light: "हल्का", dark: "गहरा" },
  ur: { system: "سسٹم", light: "روشن", dark: "گہرا" },
  bn: { system: "সিস্টেম", light: "হালকা", dark: "গাঢ়" },
  tr: { system: "Sistem", light: "Açık", dark: "Koyu" },
  ru: { system: "Система", light: "Светлая", dark: "Тёмная" },
  id: { system: "Sistem", light: "Terang", dark: "Gelap" },
  vi: { system: "Hệ thống", light: "Sáng", dark: "Tối" },
  th: { system: "ระบบ", light: "สว่าง", dark: "มืด" },
  tl: { system: "Sistema", light: "Maliwanag", dark: "Madilim" },
  zh: { system: "跟随系统", light: "浅色", dark: "深色" },
  ja: { system: "システム", light: "ライト", dark: "ダーク" },
  ko: { system: "시스템", light: "라이트", dark: "다크" },
  pl: { system: "System", light: "Jasny", dark: "Ciemny" },
  he: { system: "מערכת", light: "בהיר", dark: "כהה" },
  uk: { system: "Як у системі", light: "Світла", dark: "Темна" },
  ms: { system: "Sistem", light: "Cerah", dark: "Gelap" },
};

export function SiteThemeToggle({ locale, variant = "footer" }: { locale: Locale; variant?: "footer" | "mobile" | "gate" }) {
  const { pref, ready, setPref } = useSiteThemeState();
  const labels = LABELS[locale] ?? LABELS.en;
  const label = ({ pt: "Tema", es: "Tema", fr: "Thème", de: "Farbschema", it: "Tema", ar: "المظهر", fa: "پوسته", hi: "थीम", ur: "تھیم", bn: "থিম", tr: "Tema", ru: "Тема", id: "Tema", vi: "Giao diện", th: "ธีม", tl: "Tema", zh: "主题", ja: "テーマ", ko: "테마", pl: "Motyw", he: "ערכת נושא", uk: "Тема", ms: "Tema" } as Record<string, string>)[locale] ?? "Theme";
  return (
    <div className={`site-theme-toggle site-theme-toggle-${variant}`} role="group" aria-label={label}>
      {variant === "footer" ? <p className="footer-heading">{label}</p> : null}
      <div className={`site-theme-toggle-inner ${variant === "footer" ? "mt-4" : ""}`}>
        {OPTIONS.map((option) => (
          <button key={option} type="button" className="site-theme-toggle-btn" disabled={variant === "gate" && !ready} aria-pressed={pref === option} onClick={() => setPref(option)}>
            {labels[option]}
          </button>
        ))}
      </div>
    </div>
  );
}

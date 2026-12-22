"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { INSTITUTIONAL_CHARACTER_ART } from "../data/institutionalCharacterArt";
import { isRtlLocale, isSupportedLocale, type SupportedLocale } from "../i18n/locales";
import styles from "./HarpiaSupportPet.module.css";

const dismissText: Record<SupportedLocale, string> = {
  pt: "Fechar atendimento da Harpia", en: "Dismiss Harpia support", es: "Cerrar asistencia de Harpia",
  fr: "Fermer l’assistance Harpia", de: "Harpia-Support schließen", it: "Chiudi supporto Harpia",
  ar: "إغلاق دعم هاربيا", fa: "بستن پشتیبانی هارپیا", hi: "हार्पिया सहायता बंद करें",
  ur: "ہارپیا سپورٹ بند کریں", bn: "হার্পিয়া সহায়তা বন্ধ করুন", tr: "Harpia desteğini kapat",
  ru: "Закрыть поддержку Harpia", id: "Tutup dukungan Harpia", vi: "Đóng hỗ trợ Harpia",
  th: "ปิดการช่วยเหลือ Harpia", tl: "Isara ang suporta ng Harpia", zh: "关闭 Harpia 客服",
  ja: "Harpia サポートを閉じる", ko: "Harpia 지원 닫기", pl: "Zamknij wsparcie Harpia",
  he: "סגירת התמיכה של Harpia",
  uk: "Закрити панель підтримки Harpia",
  ms: "Tutup bantuan Harpia",
};

type TopicCopy = readonly [string, string, string, string, string, string];

// Five visible labels followed by one native-language WhatsApp message template.
const topicCopy: Record<SupportedLocale, TopicCopy> = {
  pt: ["Sinais Elite", "Formação", "Pagamentos e acesso", "Parcerias e serviços", "Outro assunto", "Olá! Preciso de ajuda. Assunto: %s."],
  en: ["Elite signals", "Training", "Payments and access", "Partnerships and services", "Something else", "Hi! I need some help. Topic: %s."],
  es: ["Señales Elite", "Formación", "Pagos y acceso", "Alianzas y servicios", "Otro asunto", "¡Hola! Necesito ayuda. Tema: %s."],
  fr: ["Signaux Elite", "Formation", "Paiements et accès", "Partenariats et services", "Autre sujet", "Bonjour ! J’ai besoin d’aide. Sujet : %s."],
  de: ["Elite-Signale", "Kurse", "Zahlung und Zugang", "Partnerschaften und Leistungen", "Anderes Anliegen", "Hallo! Ich brauche Hilfe. Thema: %s."],
  it: ["Segnali Elite", "Formazione", "Pagamenti e accesso", "Partnership e servizi", "Altro argomento", "Ciao! Mi serve aiuto. Argomento: %s."],
  ar: ["إشارات Elite", "التدريب", "الدفع والوصول", "الشراكات والخدمات", "موضوع آخر", "مرحبًا! أحتاج إلى المساعدة. الموضوع: %s."],
  fa: ["سیگنال‌های Elite", "آموزش", "پرداخت و دسترسی", "همکاری‌ها و خدمات", "موضوع دیگر", "سلام! به کمک نیاز دارم. موضوع: %s."],
  hi: ["एलीट सिग्नल", "प्रशिक्षण", "भुगतान और पहुँच", "साझेदारी और सेवाएँ", "कोई अन्य विषय", "नमस्ते! मुझे मदद चाहिए। विषय: %s।"],
  ur: ["ایلیٹ سگنلز", "تربیت", "ادائیگی اور رسائی", "شراکت داری اور خدمات", "دیگر موضوع", "سلام! مجھے مدد چاہیے۔ موضوع: %s۔"],
  bn: ["এলিট সিগন্যাল", "প্রশিক্ষণ", "পেমেন্ট ও প্রবেশাধিকার", "অংশীদারত্ব ও সেবা", "অন্য বিষয়", "নমস্কার! আমার সাহায্য দরকার। বিষয়: %s।"],
  tr: ["Elite sinyalleri", "Eğitim", "Ödemeler ve erişim", "İş ortaklıkları ve hizmetler", "Diğer konular", "Merhaba! Yardıma ihtiyacım var. Konu: %s."],
  ru: ["Сигналы Elite", "Обучение", "Оплата и доступ", "Партнёрство и услуги", "Другой вопрос", "Здравствуйте! Мне нужна помощь. Тема: %s."],
  id: ["Sinyal Elite", "Pelatihan", "Pembayaran dan akses", "Kemitraan dan layanan", "Topik lain", "Halo! Saya perlu bantuan. Topik: %s."],
  vi: ["Tín hiệu Elite", "Đào tạo", "Thanh toán và truy cập", "Đối tác và dịch vụ", "Chủ đề khác", "Xin chào! Tôi cần hỗ trợ. Chủ đề: %s."],
  th: ["สัญญาณ Elite", "การเรียนรู้", "การชำระเงินและการเข้าถึง", "ความร่วมมือและบริการ", "เรื่องอื่น ๆ", "สวัสดี! ขอความช่วยเหลือในเรื่อง %s"],
  tl: ["Mga signal ng Elite", "Pagsasanay", "Bayad at access", "Pakikipagsosyo at mga serbisyo", "Ibang paksa", "Kumusta! Kailangan ko ng tulong. Paksa: %s."],
  zh: ["Elite 信号", "培训课程", "付款和访问权限", "合作与服务", "其他问题", "您好！我需要帮助。主题：%s。"],
  ja: ["Elite シグナル", "学習コース", "支払いとアクセス", "提携・サービス", "その他", "こんにちは。%sについて相談したいです。"],
  ko: ["Elite 시그널", "교육 과정", "결제 및 이용 권한", "제휴 및 서비스", "기타 문의", "안녕하세요! 문의 주제는 %s입니다."],
  pl: ["Sygnały Elite", "Szkolenia", "Płatności i dostęp", "Partnerstwo i usługi", "Inna sprawa", "Dzień dobry! Potrzebuję pomocy. Temat: %s."],
  uk: ["Сигнали Elite", "Навчання", "Оплата й доступ", "Партнерство та послуги", "Інше питання", "Вітаю! Потрібна допомога. Тема: %s."],
  ms: ["Isyarat Elite", "Latihan", "Bayaran dan akses", "Perkongsian dan perkhidmatan", "Topik lain", "Hai! Saya perlukan bantuan. Topik: %s."],
  he: ["איתותי Elite", "הכשרה", "תשלומים וגישה", "שותפויות ושירותים", "נושא אחר", "שלום! אשמח לעזרה. הנושא: %s."],
};

function whatsappHref(link: string, template: string, topic: string) {
  try {
    const url = new URL(link);
    if (url.protocol === "https:" && ["wa.me", "api.whatsapp.com"].includes(url.hostname)) {
      url.searchParams.set("text", template.replace("%s", topic));
      return url.toString();
    }
  } catch { /* Preserve the configured support link if it cannot be parsed. */ }
  return link;
}

const SESSION_KEY = "vi-harpia-support-dismissed";

type Props = {
  locale: string;
  support: { button: string; link: string };
  hidden?: boolean;
  onContact?: () => void;
};

export function HarpiaSupportPet({ locale, support, hidden = false, onContact }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const activeLocale = isSupportedLocale(locale) ? locale : "en";
  const [open, setOpen] = useState(false);
  const pickerId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [elite, training, billing, partnership, other, message] = topicCopy[activeLocale];

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch { /* The close button still works when storage is disabled. */ }
  }, []);

  function dismiss() {
    setOpen(false);
    setDismissed(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch { /* State remains effective for the current page. */ }
  }

  if (dismissed || hidden) return null;

  return (
    <div
      data-harpia-support
      className={styles.widget}
      dir={isRtlLocale(activeLocale) ? "rtl" : "ltr"}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }}
    >
      <button
        ref={triggerRef}
        className={styles.action}
        type="button"
        aria-expanded={open}
        aria-controls={pickerId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.pet} aria-hidden="true">
          <Image {...INSTITUTIONAL_CHARACTER_ART.harpia} alt="" sizes="72px" className={styles.portrait} />
        </span>
        <span className={styles.copy}>
          <span className={styles.label}>{support.button}</span>
          <span className={styles.channel}>WhatsApp</span>
        </span>
      </button>
      <ul
        id={pickerId}
        className={styles.topics}
        aria-label={support.button}
        hidden={!open}
      >
        {[elite, training, billing, partnership, other].map((topic) => (
          <li key={topic} className={styles.topic}>
            <a
              href={whatsappHref(support.link, message, topic)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.topicLink} data-vi-track="support_harpia_click"
              onClick={() => {
                onContact?.();
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              {topic}
            </a>
          </li>
        ))}
      </ul>
      <button
        className={styles.dismiss}
        type="button"
        aria-label={dismissText[activeLocale]}
        onClick={dismiss}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

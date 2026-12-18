import type { LimitedWebsiteLocale } from "../../src/i18n/locales";
import type { WhatsAppChannelLevel } from "../../src/data/whatsappChannels";

export type NativeChannelCard = {
  title: string;
  description: string;
  unavailable: string;
  items: readonly string[];
};

type NativeDirectoryCopy = {
  title: string;
  subtitle: string;
  free: string;
  receives: string;
  navigation: string;
  cards: Record<WhatsAppChannelLevel, NativeChannelCard>;
};

export const nativeDirectory: Record<LimitedWebsiteLocale, NativeDirectoryCopy> = {
  uk: {
    title: "Офіційні канали WhatsApp",
    subtitle: "Formiga — основи фінансів, Lobo — практичний аналіз ринків. Нижче доступні два англомовні канали.",
    free: "Безкоштовно",
    receives: "Що ви отримуєте",
    navigation: "Перейти до каналу",
    cards: {
      formiga: {
        title: "Рівень Formiga",
        description: "Для тих, хто впорядковує особисті фінанси й робить перші кроки в інвестуванні.",
        unavailable: "Посилання на канал наразі недоступне.",
        items: ["Короткі пояснення про бюджет, заощадження й основи інвестування.", "Практичні приклади про особистий, професійний і фінансовий розвиток.", "Поради для поступового навчання за рівнями Formiga, Lobo й Harpia."],
      },
      lobo: {
        title: "Рівень Lobo",
        description: "Для тих, хто вже знає основи й хоче застосовувати аналіз ринку та управління ризиком на практиці.",
        unavailable: "Посилання на канал наразі недоступне.",
        items: ["Огляди світових ринків і ключових економічних подій.", "Практичний аналіз валют, акцій, ETF, криптоактивів і сировини.", "Окремі огляди й торгові ідеї; це не повний доступ до Elite."],
      },
    },
  },
  ms: {
    title: "Saluran rasmi WhatsApp",
    subtitle: "Formiga membina asas kewangan, manakala Lobo menumpukan pada analisis pasaran praktikal. Kedua-dua saluran di bawah menggunakan bahasa Indonesia.",
    free: "Percuma",
    receives: "Apa yang anda akan terima",
    navigation: "Pergi ke saluran",
    cards: {
      formiga: {
        title: "Peringkat Formiga",
        description: "Untuk anda yang ingin menyusun kewangan harian dan mengambil langkah pertama dalam pelaburan.",
        unavailable: "Pautan saluran tidak tersedia pada masa ini.",
        items: ["Penerangan ringkas tentang belanjawan, simpanan dan asas pelaburan.", "Contoh praktikal untuk pembangunan peribadi, kerjaya dan kewangan.", "Panduan pembelajaran berperingkat melalui Formiga, Lobo dan Harpia."],
      },
      lobo: {
        title: "Peringkat Lobo",
        description: "Untuk anda yang sudah memahami asas dan mahu menerapkan analisis pasaran serta pengurusan risiko.",
        unavailable: "Pautan saluran tidak tersedia pada masa ini.",
        items: ["Ulasan pasaran global dan perkembangan ekonomi utama.", "Analisis praktikal mata wang, saham, ETF, aset kripto dan komoditi.", "Ulasan terpilih dan idea dagangan; ini bukan akses penuh Elite."],
      },
    },
  },
};

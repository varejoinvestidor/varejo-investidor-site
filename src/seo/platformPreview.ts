import { withEstablishedLocaleCopy, type EstablishedLocale } from "../i18n/locales";
import type { PlatformSlug } from "../data/platformContent";
import type { SupportedLocale } from "../i18n/locales";

const details = withEstablishedLocaleCopy({
 pt: "Ordens, conexão com corretoras e testes de estratégia|Profundidade de mercado, spreads e execução de ordens|Gráficos, listas de ativos e negociação simulada",
 en: "Orders, broker connections and strategy testing|Market depth, spreads and order execution|Charts, watchlists and paper trading",
 es: "Órdenes, conexión con brókeres y pruebas de estrategias|Profundidad de mercado, diferenciales y ejecución de órdenes|Gráficos, listas de seguimiento y operaciones simuladas",
 fr: "Ordres, connexion aux courtiers et tests de stratégies|Profondeur du marché, spreads et exécution des ordres|Graphiques, listes de suivi et opérations simulées",
 de: "Aufträge, Broker-Anbindung und Strategietests|Markttiefe, Spreads und Auftragsausführung|Charts, Beobachtungslisten und simulierter Handel",
 it: "Ordini, collegamento ai broker e test di strategia|Profondità di mercato, spread ed esecuzione degli ordini|Grafici, liste di osservazione e operazioni simulate",
 ar: "الأوامر والربط بالوسطاء واختبار الاستراتيجيات|عمق السوق وفروق الأسعار وتنفيذ الأوامر|الرسوم البيانية وقوائم المراقبة والتداول التجريبي",
 fa: "سفارش‌ها، اتصال به کارگزار و آزمون راهبرد|عمق بازار، اختلاف قیمت خرید و فروش و اجرای سفارش|نمودارها، فهرست پیگیری و معامله آزمایشی",
 hi: "ऑर्डर, ब्रोकर कनेक्शन और रणनीति परीक्षण|बाज़ार की गहराई, स्प्रेड और ऑर्डर निष्पादन|चार्ट, निगरानी सूची और आभासी ट्रेडिंग",
 ur: "آرڈر، بروکر رابطہ اور حکمت عملی کی جانچ|بازار کی گہرائی، خرید و فروخت کا فرق اور آرڈر کا نفاذ|چارٹ، نگرانی کی فہرست اور فرضی تجارت",
 bn: "অর্ডার, ব্রোকার সংযোগ ও কৌশল পরীক্ষা|বাজারের গভীরতা, দামের ব্যবধান ও অর্ডার কার্যকর করা|চার্ট, নজরদারির তালিকা ও অনুশীলনী লেনদেন",
 tr: "Emirler, aracı kurum bağlantıları ve strateji testi|Piyasa derinliği, alış-satış farkı ve emir yürütme|Grafikler, takip listeleri ve sanal işlem",
 ru: "Заявки, подключение брокеров и тестирование стратегий|Глубина рынка, спреды и исполнение заявок|Графики, списки наблюдения и учебная торговля",
 id: "Pesanan, koneksi broker, dan pengujian strategi|Kedalaman pasar, selisih harga, dan eksekusi pesanan|Grafik, daftar pantauan, dan simulasi perdagangan",
 vi: "Lệnh, kết nối nhà môi giới và kiểm thử chiến lược|Độ sâu thị trường, chênh lệch giá và khớp lệnh|Biểu đồ, danh sách theo dõi và giao dịch mô phỏng",
 th: "คำสั่งซื้อขาย การเชื่อมต่อโบรกเกอร์ และการทดสอบกลยุทธ์|ความลึกตลาด ส่วนต่างราคา และการดำเนินคำสั่ง|กราฟ รายการติดตาม และการซื้อขายจำลอง",
 tl: "Mga order, koneksiyon sa broker at pagsubok ng estratehiya|Lalim ng merkado, agwat ng presyo at pagpapatupad ng order|Mga tsart, talaang sinusubaybayan at pagsasanay sa kalakalan",
 zh: "订单管理、经纪商连接与策略回测|市场深度、点差与订单执行|图表、自选列表与模拟交易",
 ja: "注文管理、ブローカー連携、戦略テスト|板情報、スプレッド、注文執行|チャート、ウォッチリスト、模擬取引",
 ko: "주문 관리, 브로커 연동, 전략 테스트|시장 깊이, 스프레드, 주문 체결|차트, 관심 목록, 모의 거래",
 pl: "Zlecenia, połączenia z brokerami i testowanie strategii|Głębokość rynku, spready i realizacja zleceń|Wykresy, listy obserwacyjne i handel symulowany",
 he: "פקודות, חיבור לברוקרים ובדיקת אסטרטגיות|עומק שוק, מרווחים וביצוע פקודות|תרשימים, רשימות מעקב ומסחר מדומה",
} satisfies Record<EstablishedLocale, string>);

export function platformPreviewDescription(slug: PlatformSlug, locale: SupportedLocale) {
 const i = slug === "metatrader-5" ? 0 : slug === "ctrader" ? 1 : 2;
 return details[locale].split("|")[i];
}

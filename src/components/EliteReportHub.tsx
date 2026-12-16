"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FinanceCardMark, type FinanceMark } from "./FinanceCardVisual";
import { EditorialCardIllustration } from "./EditorialCardIllustration";
import { AdaptiveEditorialImage } from "./AdaptiveEditorialImage";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ELITE_LASTLINK_URL,
  ELITE_STRIPE_LINKS,
  SectionHeader,
  SiteChrome,
  SupportFooter,
  fadeUp,
} from "./SiteSections";
import { translations, type Locale } from "../i18n";
import { archiveCopyFor, archiveListCopyFor } from "../elite/archiveCopy";
import { isRtlLocale, localeToHtmlLang } from "../i18n/locales";
import { INSTITUTIONAL_CHARACTER_ART } from "../data/institutionalCharacterArt";
import { ForexBrokerBannerWide } from "./ForexBrokerBannerWide";
import { fxproButtonLabels, fxproLinks } from "../data/fxproLinks";
import { eliteReportCopyJa } from "../data/eliteReportCopyJa";
import { eliteReportCopyHi } from "../data/eliteReportCopyHi";
import {
  ELITE_HISTORIC_SIGNALS_SENT,
  ELITE_MONTHLY_INITIAL_VISIBLE,
  ELITE_MONTHLY_LOAD_MORE,
} from "../elite/constants";
import type { EliteSignalTier } from "../elite/signalTier";
import { ElitePeriodTrendChart } from "../elite/ElitePeriodTrendChart";
import {
  InstitutionalChartFrame,
  PremiumAnnualBarChart,
  PremiumCumulativeAreaChart,
  PremiumDonutChart,
} from "./elite/EliteHubCharts";
import chartStyles from "./elite/EliteReportCharts.module.css";
import { EliteMonthlyHeatmap } from "./elite/EliteMonthlyHeatmap";
import { EliteOperationCard, EliteOperationsPager, paginateList } from "./elite/EliteOperationCard";
import { applyLivePipsToActiveOperations, useEliteLiveQuotes } from "./elite/useEliteLiveQuotes";
import { sortOperationsByRecency } from "./elite/eliteOperationSort";
import { buildCumulativePerformanceByYear, yearFromReportMonth } from "../elite/yearlyHubAggregates";
import {
  ELITE_LIVE_MAX_AGE_MS,
  ELITE_SNAPSHOT_MAX_AGE_MS,
  ELITE_SOURCE_REFRESH_SECONDS,
  eliteSourceAt,
  type ElitePublicData,
  type EliteSourceStatus,
} from "../elite/publicEliteSnapshot";
import { useOperationsPageSize } from "./elite/useOperationsPageSize";
import { monthlyReportHref } from "../elite/monthlyReportLink";
import { operationReportHref } from "../elite/operationReportLink";

import { eliteReportPaths } from "../data/eliteReportPaths";

export { eliteReportPaths };

type Direction = "Compra" | "Venda";

type MonthlyReport = {
  year: number;
  month: string;
  monthIndex: number;
  signals: number;
  result: string;
  pips: number;
  status: string;
  assets: string[];
};

type Operation = {
  asset: string;
  direction: Direction;
  status: "active" | "closed";
  result: string;
  pips: number;
  date: string;
  updatedAt: string;
  reportMonth: string;
  signalNumber?: number | null;
  entryPrice?: number | null;
  takePrice?: number | null;
  stopPrice?: number | null;
  takePips?: number;
  stopPips?: number;
  signalTier?: EliteSignalTier;
};

type TimelineEvent = {
  year: string;
  title: string;
  shortTitle: string;
  summary: string;
  marker: string;
  context: string;
  impact: string;
  result: string;
  tone: "gold" | "green";
};

type Copy = {
  label: string;
  heroTitle: string;
  heroSubtitle: string;
  centralMessage: string;
  primaryButton: string;
  secondaryButton: string;
  heroStats: string[];
  authorityTitle: string;
  authorityText: string;
  dashboardTitle: string;
  dashboardText: string;
  chartSignals: string;
  chartPerformance: string;
  chartAssets: string;
  chartHeatmap: string;
  selectedYear: string;
  selectedMonth: string;
  totalSignals: string;
  consolidatedResult: string;
  availableMonths: string;
  mainAssets: string;
  reports: string;
  viewReport: string;
  activeTitle: string;
  activeText: string;
  asset: string;
  direction: string;
  status: string;
  partialResult: string;
  date: string;
  update: string;
  protectedFields: string;
  levelsPublic: string;
  entry: string;
  target: string;
  stop: string;
  buy: string;
  sell: string;
  liveMovement: string;
  liveQuote: string;
  liveEntry: string;
  liveVariation: string;
  livePipsResult: string;
  liveUpdating: string;
  liveUnavailable: string;
  live: string;
  finished: string;
  available: string;
  resultsTitle: string;
  resultsText: string;
  filters: {
    year: string;
    month: string;
    asset: string;
    direction: string;
    status: string;
    all: string;
  };
  table: {
    signal: string;
    date: string;
    asset: string;
    direction: string;
    result: string;
    status: string;
    report: string;
  };
  monthlyTitle: string;
  monthlyText: string;
  monthlyCardSignals: string;
  monthlyCardPips: string;
  monthlyCardAssets: string;
  timelineTitle: string;
  timelineText: string;
  depthTitle: string;
  depthText: string;
  depthCards: Array<{ title: string; text: string }>;
  brokerTitle: string;
  brokerText: string;
  brokerButton: string;
  brokerBannerText: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
  disclaimer: string;
};

const copyByLocale: Record<Locale, Copy> = {
  pt: {
    label: "Histórico Elite",
    heroTitle: "8 anos de sinais ao vivo no WhatsApp",
    heroSubtitle: "Acompanhe a evolução histórica do Canal Elite desde agosto de 2018, com 4.419 sinais enviados, relatórios mensais e resultados consolidados.",
    centralMessage: "Desde agosto de 2018, o Varejo Investidor acompanha mercados globais e envia sinais ao vivo diretamente no WhatsApp. Esta página organiza o histórico público, os relatórios mensais e a evolução dos resultados ao longo dos anos.",
    primaryButton: "VER HISTÓRICO DE RESULTADOS",
    secondaryButton: "ENTRAR NO CANAL ELITE",
    heroStats: ["Desde agosto de 2018", "4.419 sinais enviados", "Forex, ouro, petróleo, índices, cripto e moedas globais", "Relatórios mensais consolidados"],
    authorityTitle: "O diferencial está no histórico",
    authorityText: "Poucas estruturas educacionais mantêm um histórico público tão longo de acompanhamento operacional. O Canal Elite nasceu em 2018 e evoluiu com sinais, análises, leitura de mercado e relatórios mensais. Esta central foi criada para organizar o passado e preparar o acompanhamento futuro com mais transparência, contexto e leitura visual.",
    dashboardTitle: "Painel histórico do Canal Elite",
    dashboardText: "Visualize sinais por ano, resultado acumulado, distribuição por ativo e o mapa mensal de relatórios disponíveis.",
    chartSignals: "Sinais por ano",
    chartPerformance: "Resultado acumulado por ano",
    chartAssets: "Distribuição por ativo",
    chartHeatmap: "Histórico mensal",
    selectedYear: "Ano selecionado",
    selectedMonth: "Mês selecionado",
    totalSignals: "Total de sinais",
    consolidatedResult: "Resultado consolidado",
    availableMonths: "Meses disponíveis",
    mainAssets: "Principais ativos",
    reports: "Relatórios",
    viewReport: "Ver relatório",
    activeTitle: "Operações ativas acompanhadas",
    activeText: "Sinais marcados como Free exibem entrada, alvo e stop no site. Sinais Elite mantêm alvo e stop reservados ao WhatsApp do Canal Elite.",
    asset: "Ativo",
    direction: "Direção",
    status: "Status",
    partialResult: "Resultado parcial",
    date: "Data",
    update: "Atualização",
    protectedFields: "Campos protegidos",
    levelsPublic: "Níveis do sinal",
    entry: "Entrada",
    target: "Alvo",
    stop: "Stop",
    buy: "Compra",
    sell: "Venda",
    liveMovement: "Movimentação ao vivo",
    liveQuote: "Cotação atual",
    liveEntry: "Preço de entrada",
    liveVariation: "Variação vs entrada",
    livePipsResult: "Resultado em pips",
    liveUpdating: "Atualizando…",
    liveUnavailable: "Cotação indisponível para este ativo no momento. O painel atualiza a cada 30 segundos quando houver feed.",
    live: "Ao vivo",
    finished: "Finalizado",
    available: "Disponível",
    resultsTitle: "Histórico de resultados",
    resultsText: "Resultados públicos resumidos, sem expor entrada, alvo ou stop completos.",
    filters: { year: "Ano", month: "Mês", asset: "Ativo", direction: "Direção", status: "Status", all: "Todos" },
    table: { signal: "Sinal", date: "Data", asset: "Ativo", direction: "Direção", result: "Resultado em pips", status: "Status", report: "Relatório" },
    monthlyTitle: "Relatório mensal do Canal Elite",
    monthlyText: "Resultados organizados por mês, com operações finalizadas e desempenho consolidado.",
    monthlyCardSignals: "Quantidade de sinais",
    monthlyCardPips: "Resultado total em pips",
    monthlyCardAssets: "Principais ativos operados",
    timelineTitle: "Linha do tempo desde 2018",
    timelineText: "Uma visão da evolução do Varejo Investidor, do Canal Elite e da construção histórica dos sinais ao vivo no WhatsApp.",
    depthTitle: "Mais do que sinais, uma estrutura de acompanhamento",
    depthText: "O Canal Elite combina análise, envio ao vivo, acompanhamento e relatório mensal para criar leitura contínua de mercado.",
    depthCards: [
      { title: "Análise antes do sinal", text: "Leitura de mercado, contexto técnico e cenário do ativo." },
      { title: "Envio ao vivo", text: "Sinal enviado diretamente no WhatsApp com entrada, alvo e stop." },
      { title: "Acompanhamento", text: "Atualizações sobre andamento, proteção e fechamento." },
      { title: "Relatório", text: "Consolidação mensal dos resultados e histórico operacional." },
    ],
    brokerTitle: "Abra sua conta e acompanhe os mercados globais",
    brokerText: "Para acompanhar sinais de Forex, ouro, petróleo, índices e moedas globais, você precisa operar em sua própria conta. Abra sua conta na corretora parceira e acompanhe os mercados com estrutura profissional.",
    brokerButton: "ABRIR CONTA FXPRO",
    brokerBannerText: "Clique no banner para acessar a corretora no idioma correto.",
    ctaTitle: "Acesse os sinais completos no Canal Elite",
    ctaText: "A página pública mostra o histórico e uma visão resumida das operações. Os sinais completos, com entrada, alvo, stop, análise e acompanhamento, são enviados diretamente no WhatsApp para membros do Canal Elite.",
    ctaButton: "ENTRAR NO CANAL ELITE",
    disclaimer: "O conteúdo desta página tem finalidade educacional e informativa. Histórico, sinais e dados públicos não constituem promessa de rentabilidade, recomendação individual ou garantia de resultado. Operações em Forex, criptoativos, commodities, índices e outros mercados envolvem risco e podem resultar em perdas.",
  },
  en: {
    label: "Elite History",
    heroTitle: "8 years of live WhatsApp signals",
    heroSubtitle: "Follow the historical evolution of the Elite Channel since August 2018, with more than 4,500 signals sent, monthly reports, and consolidated results.",
    centralMessage: "Since August 2018, Varejo Investidor has monitored global markets and sent live signals directly on WhatsApp. This page organizes the public history, monthly reports, and result evolution over the years.",
    primaryButton: "VIEW RESULTS HISTORY",
    secondaryButton: "JOIN ELITE CHANNEL",
    heroStats: ["Since August 2018", "+4,500 signals sent", "Forex, gold, oil, indices, crypto, and global currencies", "Consolidated monthly reports"],
    authorityTitle: "The difference is in the history",
    authorityText: "Few educational structures keep such a long public record of operational monitoring. The Elite Channel started in 2018 and evolved with signals, analysis, market reading, and monthly reports. This center was created to organize the past and prepare future monitoring with more transparency, context, and visual reading.",
    dashboardTitle: "Elite Channel historical dashboard",
    dashboardText: "View signals by year, accumulated result, asset distribution, and the monthly map of available reports.",
    chartSignals: "Signals by year",
    chartPerformance: "Accumulated result by year",
    chartAssets: "Asset distribution",
    chartHeatmap: "Monthly history",
    selectedYear: "Selected year",
    selectedMonth: "Selected month",
    totalSignals: "Total signals",
    consolidatedResult: "Consolidated result",
    availableMonths: "Available months",
    mainAssets: "Main assets",
    reports: "Reports",
    viewReport: "View report",
    activeTitle: "Monitored active operations",
    activeText: "Signals marked Free show entry, target, and stop on the site. Elite signals keep target and stop for the Elite WhatsApp channel.",
    asset: "Asset",
    direction: "Direction",
    status: "Status",
    partialResult: "Partial result",
    date: "Date",
    update: "Update",
    protectedFields: "Protected fields",
    levelsPublic: "Signal levels",
    entry: "Entry",
    target: "Target",
    stop: "Stop",
    buy: "Buy",
    sell: "Sell",
    liveMovement: "Live price movement",
    liveQuote: "Current quote",
    liveEntry: "Entry price",
    liveVariation: "Move vs entry",
    livePipsResult: "Result in pips",
    liveUpdating: "Updating…",
    liveUnavailable: "Live quote unavailable for this symbol. This panel polls every 30 seconds when a feed exists.",
    live: "Live",
    finished: "Finished",
    available: "Available",
    resultsTitle: "Results history",
    resultsText: "Summarized public results without exposing complete entry, target, or stop details.",
    filters: { year: "Year", month: "Month", asset: "Asset", direction: "Direction", status: "Status", all: "All" },
    table: { signal: "Signal", date: "Date", asset: "Asset", direction: "Direction", result: "Result in pips", status: "Status", report: "Report" },
    monthlyTitle: "Elite Channel monthly report",
    monthlyText: "Results organized by month, with completed operations and consolidated performance.",
    monthlyCardSignals: "Signal count",
    monthlyCardPips: "Total result in pips",
    monthlyCardAssets: "Main traded assets",
    timelineTitle: "Timeline since 2018",
    timelineText: "A view of the Elite Channel public evolution, with history, signal organization, and full data protected for members.",
    depthTitle: "More than signals, a monitoring structure",
    depthText: "The Elite Channel combines analysis, live delivery, monitoring, and monthly reporting to create continuous market reading.",
    depthCards: [
      { title: "Analysis before the signal", text: "Market reading, technical context, and asset scenario." },
      { title: "Live delivery", text: "Signal sent directly on WhatsApp with entry, target, and stop." },
      { title: "Monitoring", text: "Updates on progress, protection, and closure." },
      { title: "Report", text: "Monthly consolidation of results and operational history." },
    ],
    brokerTitle: "Open your account and follow global markets",
    brokerText: "To follow Forex, gold, oil, indices, and global currency signals, you need to trade in your own account. Open an account with the partner broker and follow markets with a professional structure.",
    brokerButton: "OPEN FXPRO ACCOUNT",
    brokerBannerText: "Click the banner to access the broker in the correct language.",
    ctaTitle: "Access the complete signals inside the Elite Channel",
    ctaText: "The public page shows history and a summarized view of operations. Complete signals with entry, target, stop, analysis, and monitoring are sent directly on WhatsApp to Elite Channel members.",
    ctaButton: "JOIN ELITE CHANNEL",
    disclaimer: "This page is educational and informational. Historical data, signals, and public metrics do not represent a promise of profitability, individual recommendation, or guarantee of results. Forex, crypto assets, commodities, indices, and other markets involve risk and may result in losses.",
  },
  es: {
    label: "Histórico Elite",
    heroTitle: "8 años de señales en vivo por WhatsApp",
    heroSubtitle: "Sigue la evolución histórica del Canal Elite desde agosto de 2018, con más de 4.500 señales enviadas, reportes mensuales y resultados consolidados.",
    centralMessage: "Desde agosto de 2018, Varejo Investidor acompaña los mercados globales y envía señales en vivo directamente por WhatsApp. Esta página organiza el histórico público, los reportes mensuales y la evolución de los resultados.",
    primaryButton: "VER HISTÓRICO DE RESULTADOS",
    secondaryButton: "ENTRAR AL CANAL ELITE",
    heroStats: ["Desde agosto de 2018", "+4.500 señales enviadas", "Forex, oro, petróleo, índices, cripto y monedas globales", "Reportes mensuales consolidados"],
    authorityTitle: "El diferencial está en el historial",
    authorityText: "Pocas estructuras educativas mantienen un historial público tan largo de seguimiento operativo. El Canal Elite nació en 2018 y evolucionó con señales, análisis, lectura de mercado y reportes mensuales.",
    dashboardTitle: "Panel histórico del Canal Elite",
    dashboardText: "Visualiza señales por año, resultado acumulado, distribución por activo y el mapa mensual de reportes disponibles.",
    chartSignals: "Señales por año",
    chartPerformance: "Resultado acumulado por año",
    chartAssets: "Distribución por activo",
    chartHeatmap: "Histórico mensual",
    selectedYear: "Año seleccionado",
    selectedMonth: "Mes seleccionado",
    totalSignals: "Total de señales",
    consolidatedResult: "Resultado consolidado",
    availableMonths: "Meses disponibles",
    mainAssets: "Principales activos",
    reports: "Reportes",
    viewReport: "Ver reporte",
    activeTitle: "Operaciones activas acompañadas",
    activeText: "Las señales Free muestran entrada, objetivo y stop en el sitio. Las Elite reservan objetivo y stop para el WhatsApp del Canal Elite.",
    asset: "Activo",
    direction: "Dirección",
    status: "Estado",
    partialResult: "Resultado parcial",
    date: "Fecha",
    update: "Actualización",
    protectedFields: "Campos protegidos",
    levelsPublic: "Niveles de la señal",
    entry: "Entrada",
    target: "Objetivo",
    stop: "Stop",
    buy: "Compra",
    sell: "Venta",
    liveMovement: "Movimiento en vivo",
    liveQuote: "Cotización actual",
    liveEntry: "Precio de entrada",
    liveVariation: "Variación vs entrada",
    livePipsResult: "Resultado en pips",
    liveUpdating: "Actualizando…",
    liveUnavailable: "Cotización no disponible para este activo. El panel se actualiza cada 30 segundos cuando hay feed.",
    live: "En vivo",
    finished: "Finalizado",
    available: "Disponible",
    resultsTitle: "Histórico de resultados",
    resultsText: "Resultados públicos resumidos, sin exponer entrada, objetivo o stop completos.",
    filters: { year: "Año", month: "Mes", asset: "Activo", direction: "Dirección", status: "Estado", all: "Todos" },
    table: { signal: "Señal", date: "Fecha", asset: "Activo", direction: "Dirección", result: "Resultado en pips", status: "Estado", report: "Reporte" },
    monthlyTitle: "Reporte mensual del Canal Elite",
    monthlyText: "Resultados organizados por mes, con operaciones finalizadas y desempeño consolidado.",
    monthlyCardSignals: "Cantidad de señales",
    monthlyCardPips: "Resultado total en pips",
    monthlyCardAssets: "Principales activos operados",
    timelineTitle: "Línea de tiempo desde 2018",
    timelineText: "Una vista de la evolución pública del Canal Elite, con historial, organización de señales y protección de datos completos para miembros.",
    depthTitle: "Más que señales, una estructura de seguimiento",
    depthText: "El Canal Elite combina análisis, envío en vivo, seguimiento y reporte mensual para crear lectura continua de mercado.",
    depthCards: [
      { title: "Análisis antes de la señal", text: "Lectura de mercado, contexto técnico y escenario del activo." },
      { title: "Envío en vivo", text: "Señal enviada directamente por WhatsApp con entrada, objetivo y stop." },
      { title: "Seguimiento", text: "Actualizaciones sobre avance, protección y cierre." },
      { title: "Reporte", text: "Consolidación mensual de resultados e histórico operativo." },
    ],
    brokerTitle: "Abre tu cuenta y acompaña los mercados globales",
    brokerText: "Para acompañar señales de Forex, oro, petróleo, índices y monedas globales, necesitas operar en tu propia cuenta. Abre tu cuenta en el broker asociado y acompaña los mercados con estructura profesional.",
    brokerButton: "ABRIR CUENTA FXPRO",
    brokerBannerText: "Haz clic en el banner para acceder al broker en el idioma correcto.",
    ctaTitle: "Accede a las señales completas en el Canal Elite",
    ctaText: "La página pública muestra el histórico y una visión resumida de las operaciones. Las señales completas, con entrada, objetivo, stop, análisis y seguimiento, se envían directamente por WhatsApp a miembros del Canal Elite.",
    ctaButton: "ENTRAR AL CANAL ELITE",
    disclaimer: "El contenido de esta página tiene finalidad educativa e informativa. El histórico, las señales y los datos públicos no constituyen promesa de rentabilidad, recomendación individual ni garantía de resultado. Forex, criptoactivos, commodities, índices y otros mercados implican riesgo y pueden generar pérdidas.",
  },
  fr: undefined as never,
  hi: eliteReportCopyHi as Copy,
  ar: undefined as never,
  tr: undefined as never,
  id: undefined as never,
  vi: undefined as never,
  th: undefined as never,
  ru: undefined as never,
  ur: undefined as never,
  bn: undefined as never,
  ja: eliteReportCopyJa as Copy,
  ko: undefined as never,
};

for (const locale of ["fr", "ar", "tr", "id", "vi", "th", "ru", "ur", "bn", "ko"] as Locale[]) {
  copyByLocale[locale] = copyByLocale.en;
}

const emptyReports: MonthlyReport[] = [];
const noClosedOperations: Operation[] = [];
const unknownSource = { state: "unavailable", confirmedAt: null } as const;

const noActiveOperations: Operation[] = [];

const activeOperationsState: Record<string, { empty: string; unavailable: string }> = {
  pt: { empty: "Nenhuma operação ao vivo no momento.", unavailable: "Não foi possível confirmar os sinais ativos agora." },
  es: { empty: "No hay operaciones activas en este momento.", unavailable: "No se pudieron confirmar las señales activas en este momento." },
  en: { empty: "No live operations at the moment.", unavailable: "Live signals are currently unavailable." },
  hi: { empty: "इस समय कोई सक्रिय ट्रेड नहीं है।", unavailable: "फ़िलहाल सक्रिय सिग्नल की पुष्टि नहीं हो सकी।" },
  ja: { empty: "現在進行中の取引はありません。", unavailable: "現在、稼働中のシグナルを確認できません。" },
  ar: { empty: "لا توجد عمليات نشطة حاليًا.", unavailable: "يتعذر تأكيد الإشارات النشطة حاليًا." },
  bn: { empty: "এই মুহূর্তে কোনো সক্রিয় ট্রেড নেই।", unavailable: "এই মুহূর্তে সক্রিয় সংকেত নিশ্চিত করা যায়নি।" },
  de: { empty: "Derzeit sind keine Trades aktiv.", unavailable: "Die aktiven Signale können derzeit nicht bestätigt werden." },
  fa: { empty: "در حال حاضر هیچ معامله فعالی وجود ندارد.", unavailable: "در حال حاضر تأیید سیگنال‌های فعال ممکن نیست." },
  fr: { empty: "Aucune opération en cours actuellement.", unavailable: "Impossible de confirmer les signaux actifs pour le moment." },
  he: { empty: "אין עסקאות פעילות כרגע.", unavailable: "לא ניתן לאמת כרגע את האותות הפעילים." },
  id: { empty: "Tidak ada transaksi aktif saat ini.", unavailable: "Sinyal aktif tidak dapat dikonfirmasi saat ini." },
  it: { empty: "Nessuna operazione attiva al momento.", unavailable: "Al momento non è possibile confermare i segnali attivi." },
  ko: { empty: "현재 진행 중인 거래가 없습니다.", unavailable: "현재 활성 신호를 확인할 수 없습니다." },
  pl: { empty: "Obecnie nie ma aktywnych transakcji.", unavailable: "Obecnie nie można potwierdzić aktywnych sygnałów." },
  ru: { empty: "Сейчас нет активных сделок.", unavailable: "Сейчас не удалось подтвердить активные сигналы." },
  th: { empty: "ขณะนี้ไม่มีรายการซื้อขายที่เปิดอยู่", unavailable: "ขณะนี้ไม่สามารถยืนยันสัญญาณที่ใช้งานอยู่ได้" },
  tl: { empty: "Walang aktibong trade sa ngayon.", unavailable: "Hindi makumpirma ang mga aktibong signal sa ngayon." },
  tr: { empty: "Şu anda açık işlem yok.", unavailable: "Aktif sinyaller şu anda doğrulanamıyor." },
  ur: { empty: "اس وقت کوئی فعال ٹریڈ نہیں ہے۔", unavailable: "اس وقت فعال سگنلز کی تصدیق نہیں ہو سکی۔" },
  vi: { empty: "Hiện không có giao dịch đang mở.", unavailable: "Hiện không thể xác nhận các tín hiệu đang hoạt động." },
  zh: { empty: "目前没有进行中的交易。", unavailable: "目前无法确认活跃信号。" },
};

const timelineStats = [
  { value: "2018", label: "Início dos sinais" },
  { value: "4.500+", label: "Sinais enviados" },
  { value: "8 anos", label: "Histórico operacional" },
  { value: "600 mil+", label: "Seguidores globais" },
];

const timelineEvents: TimelineEvent[] = [
  {
    year: "2018",
    title: "Criação dos sinais Elite",
    shortTitle: "Criação dos sinais Elite",
    summary: "Março de 2018 marca o início dos sinais gratuitos do Varejo Investidor. Após meses de desenvolvimento da metodologia, em agosto de 2018 foi criado oficialmente o Canal Elite, estrutura paga de acompanhamento operacional, análises e sinais enviados ao vivo pelo WhatsApp.",
    marker: "Nascimento da estrutura operacional que serviria de base para milhares de sinais enviados ao longo dos anos.",
    context: "O mercado de educação financeira ainda era dominado por cursos gravados e promessas de resultado. A proposta do Canal Elite foi diferente: acompanhar mercados reais diariamente, compartilhar operações e construir um histórico público de longo prazo.",
    impact: "Início da construção de um dos maiores históricos de sinais ao vivo enviados pelo WhatsApp para investidores de varejo.",
    result: "Criação da metodologia operacional e início do histórico que mais tarde ultrapassaria 4.500 sinais enviados.",
    tone: "gold",
  },
  {
    year: "2019",
    title: "Parceria com fundo de investimento",
    shortTitle: "Parceria com fundo",
    summary: "Primeiro contato com estruturas mais profissionais de gestão e acompanhamento de patrimônio.",
    marker: "Participação em parceria ligada à gestão de aproximadamente R$ 900 mil em capital acompanhado.",
    context: "A experiência permitiu contato com processos de risco, proteção patrimonial, acompanhamento de carteira e tomada de decisão voltada para preservação de capital.",
    impact: "Mudança de visão. O foco deixa de ser apenas operação e passa a incluir gestão, patrimônio e construção de longo prazo.",
    result: "Ampliação do conhecimento sobre estruturas profissionais de investimento.",
    tone: "gold",
  },
  {
    year: "2020",
    title: "Fundo Europeu",
    shortTitle: "Fundo Europeu",
    summary: "Participação em estrutura ligada a fundo europeu com aproximadamente R$ 19 milhões em capital acompanhado.",
    marker: "Primeira vivência relevante em ambiente internacional de gestão.",
    context: "O contato com estruturas globais trouxe uma visão mais ampla sobre liquidez, diversificação, proteção patrimonial e comportamento institucional.",
    impact: "Expansão da leitura sobre capital global e mercados internacionais.",
    result: "Fortalecimento da visão macroeconômica e internacional que mais tarde se tornaria uma das bases do método Harpia.",
    tone: "green",
  },
  {
    year: "2021",
    title: "Trader Nômade",
    shortTitle: "Trader Nômade",
    summary: "Período dedicado ao aprofundamento dos estudos, operação independente e experiência prática em diferentes ambientes.",
    marker: "Fase sabática voltada para desenvolvimento pessoal e profissional.",
    context: "Ao operar de forma independente e estudar mercados globais diariamente, surgem os conceitos que mais tarde evoluiriam para os níveis Formiga, Lobo e Harpia.",
    impact: "Consolidação da filosofia de construção patrimonial baseada em visão global.",
    result: "Fortalecimento da metodologia educacional que hoje sustenta toda a estrutura do Varejo Investidor.",
    tone: "gold",
  },
  {
    year: "2022",
    title: "Parcerias com escritórios",
    shortTitle: "Parcerias",
    summary: "Construção de relacionamentos com escritórios, assessorias e profissionais do mercado financeiro.",
    marker: "Expansão da presença institucional.",
    context: "O período foi marcado por aproximação com estruturas comerciais, assessores, investidores e profissionais ligados ao setor financeiro.",
    impact: "Aumento da compreensão sobre captação, relacionamento e posicionamento de mercado.",
    result: "Ampliação da rede estratégica e fortalecimento institucional.",
    tone: "gold",
  },
  {
    year: "2023",
    title: "Mesa Proprietária",
    shortTitle: "Mesa Proprietária",
    summary: "Participação na criação e estruturação de mesa proprietária.",
    marker: "Contato direto com processos de avaliação, risco e performance de traders.",
    context: "O ambiente de mesa proprietária exige disciplina operacional, controle emocional, métricas de desempenho e gestão rigorosa de risco.",
    impact: "Maior profundidade em processos operacionais e acompanhamento de performance.",
    result: "Experiência prática em estruturas profissionais de operação.",
    tone: "green",
  },
  {
    year: "2024",
    title: "Banco + Estratégia LATAM",
    shortTitle: "Estratégia LATAM",
    summary: "Atuação em gestão bancária e posição de manager LATAM em corretora global.",
    marker: "Responsável pela estratégia de introdução e expansão da corretora em toda a América Latina.",
    context: "O trabalho envolveu desenvolvimento de mercado, posicionamento regional, relacionamento com parceiros e expansão comercial em múltiplos países.",
    impact: "Ampliação da visão sobre bancos, corretoras, aquisição de clientes, regulação e expansão internacional.",
    result: "Consolidação da experiência institucional em nível regional.",
    tone: "gold",
  },
  {
    year: "2025",
    title: "100 Mil Seguidores",
    shortTitle: "100 Mil Seguidores",
    summary: "A comunidade Varejo Investidor ultrapassa a marca de 100 mil seguidores.",
    marker: "Crescimento acelerado da presença digital.",
    context: "Após anos produzindo conteúdo, relatórios e análises, a audiência passa a crescer de forma consistente.",
    impact: "Maior alcance da metodologia Formiga, Lobo e Harpia.",
    result: "Fortalecimento da autoridade digital e expansão da comunidade.",
    tone: "green",
  },
  {
    year: "2026",
    title: "Expansão Internacional",
    shortTitle: "Expansão Internacional",
    summary: "O projeto alcança múltiplos idiomas e amplia sua presença para diferentes regiões do mundo.",
    marker: "Mais de 4.500 sinais enviados ao vivo desde 2018 e aproximadamente 600 mil seguidores.",
    context: "O conteúdo passa a ser distribuído em diversos idiomas, atingindo públicos da América Latina, Europa, Ásia e Oriente Médio.",
    impact: "Transformação do Varejo Investidor em uma estrutura internacional de educação financeira, sinais e relatórios.",
    result: "Consolidação da marca como plataforma global voltada ao investidor de varejo.",
    tone: "green",
  },
];

function formatMonthlyAssetsPreview(assets: string[], locale: Locale): string {
  if (!assets.length) return "—";
  const max = 4;
  if (assets.length <= max) return assets.join(" · ");
  return `${assets.slice(0, max).join(" · ")} · +${formatNumber(assets.length - max, locale)}`;
}

function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "pt" ? "pt-BR" : locale).format(value);
}

function formatPips(value: number, locale: Locale) {
  return `${value >= 0 ? "+" : ""}${formatNumber(value, locale)} pips`;
}

function getYearSummary(year: number, reportSource: MonthlyReport[], completed: Operation[] = []) {
  const yearReports = reportSource.filter((report) => report.year === year);
  const signalsFromReports = yearReports.reduce((sum, report) => sum + report.signals, 0);
  const pipsFromReports = yearReports.reduce((sum, report) => sum + report.pips, 0);
  const yearOps = completed.filter((op) => {
    const parts = op.reportMonth.split("/");
    return parts.length === 2 && Number(parts[1]) === year;
  });
  const signals = yearOps.length > 0 ? yearOps.length : signalsFromReports;
  const pipsFromOps = yearOps.reduce((sum, op) => sum + (op.pips ?? 0), 0);
  const pips = pipsFromOps > 0 ? pipsFromOps : pipsFromReports;
  const percentReports = yearReports.filter((report) => report.result.includes("%"));
  const assets = Array.from(new Set(yearReports.flatMap((report) => report.assets)));

  return {
    reports: yearReports,
    signals,
    pips,
    result: pips ? formatPips(pips, "pt") : percentReports.map((report) => report.result).join(" / "),
    assets,
  };
}

function monthlyCardHref(report: MonthlyReport) {
  return monthlyReportHref(report.month, report.year);
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="border border-gold/20 bg-paper px-4 py-3 text-sm font-bold text-ink outline-none transition focus:border-gold">
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function reportMonthLabel(report: MonthlyReport, locale: Locale) {
  return new Intl.DateTimeFormat(localeToHtmlLang(locale), {
    month: "long", year: "numeric", timeZone: "UTC", calendar: "gregory",
  }).format(new Date(Date.UTC(report.year, report.monthIndex, 1)));
}

function localizedPipResult(result: string, pips: number, locale: Locale, unit: string) {
  if (!Number.isFinite(pips) || !/pips?$/i.test(result.trim())) return result;
  // Keep the original report if a legacy row has a nonzero text result but no numeric data.
  if (pips === 0 && !/^[+−-]?0(?:[.,]0+)?\s*pips?$/i.test(result.trim())) return result;
  return `${pips >= 0 ? "+" : ""}${formatNumber(pips, locale)} ${unit.toLocaleLowerCase(localeToHtmlLang(locale))}`;
}

function localizedReportStatus(report: MonthlyReport, copy: ReturnType<typeof archiveCopyFor>) {
  return /^(finalizado|finalized|completed|closed)$/i.test(report.status.trim()) ? copy.published : report.status;
}

const signalAuthorCredit: Readonly<Record<string, string>> = {
  "pt": "Todos os sinais do Elite são analisados e enviados manualmente por Vinicius Pereira, fundador do Varejo Investidor.",
  "en": "Every Elite signal is analyzed and sent manually by Vinicius Pereira, founder of Varejo Investidor.",
  "es": "Vinicius Pereira, fundador de Varejo Investidor, analiza y envía manualmente todas las señales de Elite.",
  "fr": "Chaque signal Elite est analysé et envoyé manuellement par Vinicius Pereira, fondateur de Varejo Investidor.",
  "de": "Alle Elite-Signale werden von Vinicius Pereira, dem Gründer von Varejo Investidor, analysiert und manuell versendet.",
  "it": "Tutti i segnali Elite sono analizzati e inviati manualmente da Vinicius Pereira, fondatore di Varejo Investidor.",
  "ar": "يحلّل فينيسيوس بيريرا، مؤسس Varejo Investidor، جميع إشارات Elite ويرسلها يدويًا.",
  "fa": "وینیسیوس پریرا، بنیان‌گذار Varejo Investidor، همه سیگنال‌های Elite را تحلیل و به‌صورت دستی ارسال می‌کند.",
  "hi": "Varejo Investidor के संस्थापक विनीसियस परेरा Elite के सभी संकेतों का विश्लेषण करते हैं और उन्हें स्वयं भेजते हैं।",
  "ur": "Varejo Investidor کے بانی وینیسیوس پریرا Elite کے تمام سگنلز کا تجزیہ کرتے ہیں اور انہیں خود بھیجتے ہیں۔",
  "bn": "Varejo Investidor-এর প্রতিষ্ঠাতা ভিনিসিয়ুস পেরেইরা Elite-এর প্রতিটি সংকেত বিশ্লেষণ করেন এবং নিজে পাঠান।",
  "tr": "Tüm Elite sinyallerini Varejo Investidor’un kurucusu Vinicius Pereira analiz eder ve manuel olarak gönderir.",
  "ru": "Все сигналы Elite анализирует и отправляет вручную Винисиус Перейра, основатель Varejo Investidor.",
  "id": "Setiap sinyal Elite dianalisis dan dikirim secara manual oleh Vinicius Pereira, pendiri Varejo Investidor.",
  "vi": "Mọi tín hiệu Elite đều do Vinicius Pereira, nhà sáng lập Varejo Investidor, trực tiếp phân tích và gửi thủ công.",
  "th": "วินิซิอุส เปเรรา ผู้ก่อตั้ง Varejo Investidor เป็นผู้วิเคราะห์และส่งสัญญาณ Elite ทุกสัญญาณด้วยตนเอง",
  "tl": "Si Vinicius Pereira, tagapagtatag ng Varejo Investidor, mismo ang nagsusuri at mano-manong nagpapadala ng lahat ng signal ng Elite.",
  "zh": "Elite 的每条信号均由 Varejo Investidor 创始人维尼修斯·佩雷拉分析并手动发送。",
  "ja": "Eliteのシグナルはすべて、Varejo Investidorの創設者ヴィニシウス・ペレイラが分析し、本人が手動で配信しています。",
  "ko": "모든 Elite 시그널은 Varejo Investidor 설립자인 비니시우스 페레이라가 분석하고 직접 발송합니다.",
  "pl": "Każdy sygnał Elite analizuje i wysyła ręcznie Vinicius Pereira, założyciel Varejo Investidor.",
  "he": "ויניסיוס פריירה, מייסד Varejo Investidor, מנתח ושולח ידנית את כל האותות של Elite."
};

export default function EliteReportHub({ initialLocale, hubData, historyOnly = false }: { initialLocale: Locale; hubData?: ElitePublicData; historyOnly?: boolean }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const revealTransition = reduceMotion ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [requestedYear, setSelectedYear] = useState<number | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState("");
  const [selectedTimelineYear, setSelectedTimelineYear] = useState("2026");
  const [filters, setFilters] = useState({ year: "Todos", month: "Todos", asset: "Todos", direction: "Todos", status: "Todos" });
  const [activeOpsPage, setActiveOpsPage] = useState(1);
  const [closedOpsPage, setClosedOpsPage] = useState(1);
  const [monthlyReportsVisible, setMonthlyReportsVisible] = useState(ELITE_MONTHLY_INITIAL_VISIBLE);
  const operationsPageSize = useOperationsPageSize();

  useEffect(() => {
    if (historyOnly) return;
    const timer = window.setInterval(() => router.refresh(), ELITE_SOURCE_REFRESH_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [router, historyOnly]);

  const suppliedSource = hubData?.source ?? unknownSource;
  const confirmedAt = suppliedSource.confirmedAt;
  useEffect(() => {
    if (!confirmedAt) return;
    const markTime = () => setCheckedAt(Date.now());
    const age = Date.now() - Date.parse(confirmedAt);
    markTime();
    const timers = [ELITE_LIVE_MAX_AGE_MS, ELITE_SNAPSHOT_MAX_AGE_MS]
      .filter((limit) => age < limit)
      .map((limit) => window.setTimeout(markTime, limit - age + 1));
    document.addEventListener("visibilitychange", markTime);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      document.removeEventListener("visibilitychange", markTime);
    };
  }, [confirmedAt]);

  const derivedSource = confirmedAt && checkedAt !== null
    ? eliteSourceAt(confirmedAt, Math.max(checkedAt, Date.parse(confirmedAt)))
    : suppliedSource;
  const source = suppliedSource.confirmedAt && derivedSource.state === "archive"
    ? unknownSource
    : suppliedSource.state === "snapshot" && derivedSource.state === "current"
      ? suppliedSource
      : derivedSource;
  const displayedData = source.state === "unavailable" ? undefined : hubData;
  const currentData = source.state === "current" ? displayedData : undefined;
  const reportsData = displayedData?.monthly ?? emptyReports;
  const completedOperationsData = displayedData?.completedOperations ?? noClosedOperations;
  const hasLiveOperationsResponse = !historyOnly && Array.isArray(currentData?.activeOperations);
  const activeOperationsData = hasLiveOperationsResponse ? currentData!.activeOperations! : noActiveOperations;

  const availableYears = useMemo(() => {
    const years = new Set(reportsData.map((report) => report.year));
    for (const operation of completedOperationsData) {
      const year = yearFromReportMonth(operation.reportMonth);
      if (year !== null) years.add(year);
    }
    return [...years].sort((a, b) => a - b);
  }, [reportsData, completedOperationsData]);
  const selectedYear = requestedYear !== null && availableYears.includes(requestedYear) ? requestedYear : availableYears.at(-1) ?? requestedYear ?? new Date().getFullYear();

  const t = translations[locale] ?? translations.en;
  const copy = copyByLocale[locale] ?? copyByLocale.en;
  const historyCopy = useMemo(() => archiveCopyFor(locale), [locale]);
  const archiveList = archiveListCopyFor(locale);
  const ctaHref = locale === "pt" ? ELITE_LASTLINK_URL : ELITE_STRIPE_LINKS[3];
  const selectedYearSummary = getYearSummary(selectedYear, reportsData, completedOperationsData);
  const selectedMonth =
    reportsData.find((report) => report.year === selectedYear && `${report.year}-${report.monthIndex}` === selectedMonthKey) ??
    selectedYearSummary.reports.at(-1);
  const publicSignalsHighlight = useMemo(() => {
    const fromDb = displayedData?.stats?.totalSignals ?? 0;
    return Math.max(ELITE_HISTORIC_SIGNALS_SENT, fromDb);
  }, [displayedData?.stats?.totalSignals]);

  const archiveOnly = source.state === "archive" || historyOnly;
  const firstArchiveYear = availableYears[0], lastArchiveYear = availableYears.at(-1);
  const archiveRange = firstArchiveYear === lastArchiveYear ? String(firstArchiveYear ?? "") : `${firstArchiveYear}–${lastArchiveYear}`;
  const archiveScope = `${formatNumber(reportsData.length, locale)} ${historyCopy.months} · ${archiveRange}`;
  const heroStats =
    displayedData?.stats && displayedData.stats.closedCount > 0
      ? [
          archiveOnly ? archiveScope : historyCopy.since,
          `${formatNumber(archiveOnly ? displayedData.stats.closedCount : publicSignalsHighlight, locale)} ${archiveOnly ? historyCopy.closed : historyCopy.sent}`,
          `${displayedData.stats.totalPips >= 0 ? "+" : ""}${formatNumber(displayedData.stats.totalPips, locale)} ${historyCopy.publicPips}`,
          `${historyCopy.winRate}: ${displayedData.stats.winRate}`,
        ]
      : copy.heroStats.filter((_, index) => source.state === "current" || index !== 1);

  const monthlyReportsNewestFirst = useMemo(() => reportsData.slice().reverse(), [reportsData]);
  const selectedTimelineEvent = timelineEvents.find((event) => event.year === selectedTimelineYear) ?? timelineEvents[timelineEvents.length - 1];

  const yearlyPerformance = useMemo(
    () => displayedData?.historyYearSeries?.filter((row) => availableYears.includes(row.year)) ??
      buildCumulativePerformanceByYear(completedOperationsData, reportsData, availableYears),
    [completedOperationsData, reportsData, availableYears, displayedData?.historyYearSeries],
  );

  const annualData = useMemo(() => {
    return yearlyPerformance.map((row) => {
      const summary = getYearSummary(row.year, reportsData, completedOperationsData);
      return {
        year: row.year,
        signals: row.signals > 0 ? row.signals : summary.signals,
        assets: summary.assets,
      };
    });
  }, [yearlyPerformance, reportsData, completedOperationsData]);

  const performanceData = useMemo(
    () => yearlyPerformance.map(({ year, value, signals }) => ({ year, value, signals })),
    [yearlyPerformance],
  );

  const assetDistribution = useMemo(() => {
    const colors = ["#c6994a", "#16a34a", "#3b82f6", "#ef4444", "#8b5cf6", "#f97316", "#14b8a6", "#94a3b8"];
    const counts = new Map<string, number>(Object.entries(displayedData?.assetCounts ?? {}));
    for (const op of completedOperationsData) counts.set(op.asset, (counts.get(op.asset) ?? 0) + 1);
    const sorted = Array.from(counts.entries()).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
    const list = sorted.length > 8
      ? [...sorted.slice(0,7), [historyCopy.otherAssets, sorted.slice(7).reduce((sum,[,n])=>sum+n,0)] as [string,number]]
      : sorted;
    return list.map(([label,value],index)=>({label,value,color:colors[index]}));
  }, [completedOperationsData, displayedData?.assetCounts, historyCopy.otherAssets]);

  const sortedActiveOperations = useMemo(
    () => sortOperationsByRecency(activeOperationsData),
    [activeOperationsData],
  );

  const activeQuoteAssets = useMemo(
    () => Array.from(new Set(sortedActiveOperations.map((op) => op.asset))),
    [sortedActiveOperations],
  );

  const {
    prices: livePrices,
    updatedAt: liveQuotesUpdatedAt,
    loading: liveQuotesLoading,
  } = useEliteLiveQuotes(activeQuoteAssets, hasLiveOperationsResponse && sortedActiveOperations.length > 0, confirmedAt);

  const activeOperationsWithLivePips = useMemo(
    () => applyLivePipsToActiveOperations(sortedActiveOperations, livePrices),
    [sortedActiveOperations, livePrices],
  );

  const filteredOperations = useMemo(() => {
    const list = completedOperationsData.filter((operation) => {
      const [monthName, yearText] = operation.reportMonth.split("/");
      return (
        (filters.year === "Todos" || filters.year === yearText) &&
        (filters.month === "Todos" || filters.month === monthName) &&
        (filters.asset === "Todos" || filters.asset === operation.asset) &&
        (filters.direction === "Todos" || filters.direction === operation.direction) &&
        (filters.status === "Todos" || filters.status === copy.finished)
      );
    });
    return sortOperationsByRecency(list);
  }, [completedOperationsData, copy.finished, filters]);

  useEffect(() => {
    setClosedOpsPage(1);
  }, [filters]);

  useEffect(() => {
    setActiveOpsPage(1);
    setClosedOpsPage(1);
  }, [operationsPageSize]);

  const activePagination = useMemo(
    () => paginateList(activeOperationsWithLivePips, activeOpsPage, operationsPageSize),
    [activeOperationsWithLivePips, activeOpsPage, operationsPageSize],
  );

  const closedPagination = useMemo(
    () => paginateList(filteredOperations, closedOpsPage, operationsPageSize),
    [filteredOperations, closedOpsPage, operationsPageSize],
  );

  const operationsStats =
    locale === "en"
      ? {
          live: "Live",
          finished: "Closed",
          filtered: "In this filter",
          totalPublic: "Public history",
        }
      : locale === "es"
        ? {
            live: "Activas",
            finished: "Finalizadas",
            filtered: "En este filtro",
            totalPublic: "Histórico público",
          }
        : {
            live: "Ao vivo",
            finished: "Finalizadas",
            filtered: "Neste filtro",
            totalPublic: "Histórico público",
          };

  function changeLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    window.localStorage.setItem("varejo_language", nextLocale);
    window.localStorage.setItem("language", nextLocale);
    window.location.href = eliteReportPaths[nextLocale] ?? eliteReportPaths.en;
  }

  const setFilter = (key: keyof typeof filters, value: string) => setFilters((current) => ({ ...current, [key]: value }));

  const historyPanel = (
      <section id="historico-resultados" className={`${chartStyles.dashboard} border-y border-[color:var(--chart-line)] bg-[color:var(--chart-inset)] px-4 py-12 sm:px-6 lg:px-10 lg:py-16`}>
        <div className="mx-auto w-full max-w-[96rem]">
          <div className={chartStyles.intro}>
            <SectionHeader eyebrow={historyCopy.dashboard} title={historyCopy.title} text={historyCopy.intro} />
          </div>
          <p role="status" data-elite-source={source.state} className={`${chartStyles.panel} mt-4 text-sm leading-relaxed`}>
            {historyCopy[source.state]}
            {reportsData.length > 0 && <strong className="mt-2 block">{archiveScope}</strong>}
            {(source.confirmedAt ?? displayedData?.archivedAt) && <time className="mt-1 block text-xs text-[color:var(--chart-muted)]" dateTime={source.confirmedAt ?? displayedData?.archivedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date((source.confirmedAt ?? displayedData?.archivedAt)!))} UTC</time>}
          </p>
          {locale === "pt" && (
            <aside className={`${chartStyles.panel} mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
              <div>
                <strong className="block text-base">Fevereiro de 2026 | Histórico da conta</strong>
                <p className="mt-1 text-sm text-[color:var(--chart-muted)]">69 operações em conciliação. Este relatório não integra os totais de sinais verificados.</p>
              </div>
              <a className="shrink-0 rounded-lg border border-[color:var(--chart-line)] px-4 py-3 text-sm font-semibold hover:opacity-80" href="/historico/conta-fevereiro-2026">Consultar relatório</a>
            </aside>
          )}
          {annualData.length > 0 ? <>
          <div className="elite-report-dashboard-grid mt-6 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <PremiumAnnualBarChart
              data={annualData}
              locale={locale}
              onSelect={setSelectedYear}
              selectedYear={selectedYear}
              title={historyCopy.signalsByYear}
              signalLabel={historyCopy.signals}
            />
            <PremiumCumulativeAreaChart data={performanceData} locale={locale} title={historyCopy.performance} pipLabel={archiveList.pips} />
            <PremiumDonutChart data={assetDistribution} title={historyCopy.assetDistribution} locale={locale} signalLabel={historyCopy.signals} />
            <InstitutionalChartFrame
              title={historyCopy.monthlyHistory}
              footer={historyCopy.heatmapNote}
            >
              <EliteMonthlyHeatmap
                years={annualData.map(({ year }) => year)}
                locale={locale}
                selectedYear={selectedYear}
                selectedMonthIndex={selectedMonth?.monthIndex}
                yearLabel={historyCopy.year}
                signalLabel={historyCopy.signals}
                noReportLabel={historyCopy.noReport}
                pipLabel={archiveList.pips}
                onYearSelect={setSelectedYear}
                getCell={(year, monthIndex) => {
                  const report = reportsData.find((entry) => entry.year === year && entry.monthIndex === monthIndex);
                  if (!report) return null;
                  return {
                    year: report.year,
                    monthIndex: report.monthIndex,
                    signals: report.signals,
                    pips:
                      report.pips !== 0
                        ? report.pips
                        : report.result.trim().startsWith("+")
                          ? 1
                          : report.result.trim().startsWith("-")
                            ? -1
                            : 0,
                  };
                }}
                onSelect={(cell) => {
                  setSelectedYear(cell.year);
                  setSelectedMonthKey(`${cell.year}-${cell.monthIndex}`);
                }}
              />
            </InstitutionalChartFrame>
          </div>

          <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <article data-report-selected-year className={chartStyles.panel}>
              <div className="flex min-w-0 items-center gap-3">
                <FinanceCardMark kind="time" className="!size-9 [&>svg]:size-5" />
                <p className={chartStyles.heading}>{historyCopy.year}</p>
              </div>
              <h3 className="mt-3 font-mono text-4xl font-black text-[color:var(--chart-text)]">{selectedYear}</h3>
              <dl className="mt-4 grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
                <HistoryMetric label={historyCopy.signals} value={formatNumber(selectedYearSummary.signals, locale)} />
                <HistoryMetric signed label={historyCopy.result} value={localizedPipResult(selectedYearSummary.result || "—", selectedYearSummary.pips, locale, archiveList.pips)} />
                <HistoryMetric label={historyCopy.availableMonths} value={formatNumber(selectedYearSummary.reports.length, locale)} />
                <HistoryMetric label={historyCopy.assets} value={selectedYearSummary.assets.join(", ") || "—"} />
              </dl>
            </article>
            <article data-report-selected-month className={chartStyles.panel}>
              <div className="flex min-w-0 items-center gap-3">
                <FinanceCardMark kind="research" className="!size-9 [&>svg]:size-5" />
                <p className={chartStyles.heading}>{historyCopy.month}</p>
              </div>
              {selectedMonth ? <>
              <h3 className="mt-3 break-words font-serif text-3xl tracking-[-0.04em] text-[color:var(--chart-text)] md:text-4xl">{reportMonthLabel(selectedMonth, locale)}</h3>
              <dl className="mt-4 grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
                <HistoryMetric label={historyCopy.signals} value={formatNumber(selectedMonth.signals, locale)} />
                <HistoryMetric signed label={historyCopy.result} value={localizedPipResult(selectedMonth.result, selectedMonth.pips, locale, archiveList.pips)} />
                <HistoryMetric label={historyCopy.assets} value={selectedMonth.assets.join(", ")} />
                <HistoryMetric label={historyCopy.status} value={localizedReportStatus(selectedMonth, historyCopy)} />
              </dl>
              <a href={monthlyCardHref(selectedMonth)} className={chartStyles.summaryLink}>{historyCopy.viewReport}</a>
              </> : <p className="mt-3 text-sm text-[color:var(--chart-muted)]">{historyCopy.noYearReport}</p>}
            </article>
          </div>
          </> : null}
        </div>
      </section>
  );
  if (historyOnly) return historyPanel;

  return (
    <main
      lang={localeToHtmlLang(locale)}
      dir={isRtlLocale(locale) ? "rtl" : "ltr"}
      className="elite-report-page page-content min-h-screen overflow-x-clip bg-ink text-paper"
    >
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />

      <section className="page-hero premium-stage relative border-b border-gold/[0.14] px-5 pb-16 pt-36 md:px-8 md:pb-24 md:pt-48">
        <div className="finance-particles" />
        <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-rise/[0.12] blur-3xl" />
        <div className="absolute left-0 top-40 h-80 w-80 rounded-full bg-gold/[0.1] blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end">
            <motion.div initial={reduceMotion ? false : "hidden"} animate="visible" variants={fadeUp} transition={revealTransition}>
              <p className="text-xs font-black uppercase tracking-[0.32em] text-gold">{copy.label}</p>
              <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[0.94] tracking-[-0.06em] text-paper md:text-7xl">{copy.heroTitle}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-paper/72 md:text-xl">{copy.heroSubtitle}</p>
              <p className="mt-6 max-w-3xl text-base leading-8 text-paper/62">{copy.centralMessage}</p>
              <p data-elite-signal-author className="mt-4 max-w-3xl text-sm font-semibold leading-6 text-paper/80 md:text-base">
                {signalAuthorCredit[locale] ?? signalAuthorCredit.en}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#historico-resultados" className="premium-button-gold inline-flex items-center justify-center bg-gold px-6 py-4 text-sm font-black uppercase tracking-[0.16em] text-ink transition hover:-translate-y-0.5">{copy.primaryButton}</a>
                <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center border border-gold/30 px-6 py-4 text-sm font-black uppercase tracking-[0.16em] text-paper transition hover:border-gold hover:text-gold">{copy.secondaryButton}</a>
              </div>
            </motion.div>
            <div>
              <div className="character-plate min-w-0">
                <AdaptiveEditorialImage {...INSTITUTIONAL_CHARACTER_ART.research} alt={copy.label} sizes="(min-width: 1024px) 580px, 90vw" priority className="mx-auto h-auto w-auto max-w-full object-contain" />
              </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {heroStats.map((stat) => (
                <article key={stat} className="terminal-module border border-gold/[0.22] bg-paper/[0.04] p-5 backdrop-blur-sm shadow-[0_0_40px_rgba(198,153,74,0.08)]">
                  <p className="text-sm font-semibold leading-relaxed tracking-[0.04em] text-paper/80">{stat}</p>
                </article>
              ))}
            </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl border border-gold/16 bg-white/[0.03] p-6 md:p-8">
          <SectionHeader eyebrow={copy.label} title={copy.authorityTitle} text={copy.authorityText} />
        </div>
      </section>

      {currentData?.traderPerformance?.length ? (
        <section className={`${chartStyles.dashboard} ${chartStyles.periodPerformance} border-y border-white/[0.06] px-4 py-16 md:px-8 md:py-20`}>
          <div className="mx-auto max-w-7xl">
            <div className={`${chartStyles.intro} max-w-3xl`}>
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">
                {locale === "en" ? "Performance" : locale === "es" ? "Rendimiento" : "Desempenho"}
              </p>
              <h2 className="mt-3 font-serif text-4xl tracking-[-0.03em] text-paper md:text-5xl">
                {locale === "en" ? "Performance" : locale === "es" ? "Rendimiento" : "Desempenho"}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-paper/55">
                {locale === "en"
                  ? "Public desk snapshot: signals, win rate and pips by day, week and month."
                  : locale === "es"
                    ? "Resumen público del desk: señales, acierto y pips por día, semana y mes."
                    : "Resumo público do desk: sinais, taxa de acerto e resultado em pips por dia, semana e mês."}
              </p>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {currentData.traderPerformance.map((period) => (
                <article
                  key={period.key}
                  className={chartStyles.panel}
                >
                  <p className={chartStyles.heading}>{period.label}</p>
                  <dl className="mt-5 space-y-3 text-sm">
                    <MetricRow
                      label={locale === "en" ? "Operations" : "Operações"}
                      value={String(period.operations)}
                      emphasize
                    />
                    <MetricRow label={locale === "en" ? "Closed" : "Finalizadas"} value={String(period.closed)} />
                    <MetricRow label={locale === "en" ? "Win rate" : "Taxa de acerto"} value={period.winRate} />
                    <MetricRow
                      label={locale === "en" ? "Pips" : "Pips"}
                      value={`${period.pips > 0 ? "+" : ""}${formatNumber(period.pips, locale)}`}
                      accent={period.pips > 0 ? "rise" : period.pips < 0 ? "fall" : undefined}
                      emphasize
                    />
                  </dl>
                </article>
              ))}
            </div>
            {currentData.trend ? (
              <ElitePeriodTrendChart snapshotTrend={currentData.trend} variant="public" />
            ) : null}
          </div>
        </section>
      ) : null}

      {historyPanel}

      <section className="px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl">
          <SectionHeader eyebrow="Elite" title={copy.activeTitle} text={copy.activeText} />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <OperationsStat mark="liquidity" label={operationsStats.live} value={hasLiveOperationsResponse ? formatNumber(sortedActiveOperations.length, locale) : "—"} tone="rise" />
            <OperationsStat mark="research" label={operationsStats.finished} value={displayedData ? formatNumber(completedOperationsData.length, locale) : "—"} tone="gold" />
            <OperationsStat mark="volume" label={operationsStats.totalPublic} value={hasLiveOperationsResponse ? formatNumber(sortedActiveOperations.length + completedOperationsData.length, locale) : "—"} />
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {activePagination.slice.map((operation, index) => (
              <EliteOperationCard
                key={`active-${operation.signalNumber ?? "x"}-${operation.asset}-${operation.date}-${index}`}
                operation={operation}
                copy={copy}
                locale={locale}
                mode="active"
                index={index}
                quoteUpdatedAt={liveQuotesUpdatedAt}
                quoteLoading={liveQuotesLoading}
              />
            ))}
          </div>
          {sortedActiveOperations.length === 0 ? (
            <p className="mt-8 rounded border border-dashed border-white/12 px-4 py-10 text-center text-sm text-paper/50">
              {(activeOperationsState[locale] ?? activeOperationsState.en)[hasLiveOperationsResponse ? "empty" : "unavailable"]}
            </p>
          ) : null}
          <div className="mt-6">
            <EliteOperationsPager
              page={activePagination.page}
              totalPages={activePagination.totalPages}
              totalItems={activePagination.total}
              pageSize={operationsPageSize}
              onPage={setActiveOpsPage}
              locale={locale}
            />
          </div>
        </div>
      </section>

      {displayedData ? <section id="historico-operacoes" className={`${chartStyles.dashboard} ${chartStyles.finalResults} border-y border-white/8 bg-white/[0.025] px-4 py-14 md:px-8 md:py-18`}>
        <div className="mx-auto max-w-7xl">
          <div className={chartStyles.intro}>
            <SectionHeader eyebrow="Pips" title={copy.resultsTitle} text={copy.resultsText} />
          </div>
          <p className="mt-4 text-sm text-paper/55">
            {locale === "en"
              ? "Browse finished signals as cards. Paginate to see the full public history and operation volume."
              : locale === "es"
                ? "Recorra las operaciones finalizadas en tarjetas. Use páginas para ver el volumen del histórico."
                : "Navegue pelas operações finalizadas em cards. As páginas mostram o volume e a profundidade do histórico público."}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded border border-gold/25 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold">
              {operationsStats.filtered}: {filteredOperations.length}
            </span>
            <span className="text-xs text-paper/45">
              {operationsStats.finished}: {completedOperationsData.length}
            </span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <SelectField label={copy.filters.year} value={filters.year} options={[copy.filters.all, ...Array.from(new Set(completedOperationsData.map((operation) => operation.reportMonth.split("/")[1])))]} onChange={(value) => setFilter("year", value === copy.filters.all ? "Todos" : value)} />
            <SelectField label={copy.filters.month} value={filters.month} options={[copy.filters.all, ...Array.from(new Set(completedOperationsData.map((operation) => operation.reportMonth.split("/")[0])))]} onChange={(value) => setFilter("month", value === copy.filters.all ? "Todos" : value)} />
            <SelectField label={copy.filters.asset} value={filters.asset} options={[copy.filters.all, ...Array.from(new Set(completedOperationsData.map((operation) => operation.asset)))]} onChange={(value) => setFilter("asset", value === copy.filters.all ? "Todos" : value)} />
            <SelectField label={copy.filters.direction} value={filters.direction} options={[copy.filters.all, "Compra", "Venda"]} onChange={(value) => setFilter("direction", value === copy.filters.all ? "Todos" : value)} />
            <SelectField label={copy.filters.status} value={filters.status} options={[copy.filters.all, copy.finished]} onChange={(value) => setFilter("status", value === copy.filters.all ? "Todos" : value)} />
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {closedPagination.slice.map((operation, index) => (
              <EliteOperationCard
                key={`closed-${operation.signalNumber ?? "x"}-${operation.asset}-${operation.date}-${index}`}
                operation={operation}
                copy={copy}
                locale={locale}
                mode="closed"
                index={index}
                reportHref={operationReportHref(operation.reportMonth, locale)}
              />
            ))}
          </div>
          {filteredOperations.length === 0 ? (
            <p className="mt-8 rounded border border-dashed border-white/12 px-4 py-10 text-center text-sm text-paper/50">
              {locale === "en" ? "No operations match these filters." : locale === "es" ? "Ninguna operación con estos filtros." : "Nenhuma operação com estes filtros."}
            </p>
          ) : null}
          <div className="mt-6">
            <EliteOperationsPager
              page={closedPagination.page}
              totalPages={closedPagination.totalPages}
              totalItems={closedPagination.total}
              pageSize={operationsPageSize}
              onPage={setClosedOpsPage}
              locale={locale}
            />
          </div>
        </div>
      </section> : null}

      {displayedData ? <section className="px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl">
          <SectionHeader eyebrow="Elite" title={archiveList.title} text={archiveList.intro} />
          <div className="mt-6 rounded-xl border border-gold/18 bg-black/30 px-4 py-4 md:flex md:items-center md:justify-between md:gap-6">
            {displayedData.stats ? <p className="font-serif text-2xl tracking-tight text-paper md:text-3xl">
              {formatNumber(publicSignalsHighlight, locale)}{" "}
              <span className="text-lg text-paper/70">
                {historyCopy.sent}
              </span>
            </p> : null}
            <p className="mt-2 max-w-md text-sm leading-6 text-paper/55 md:mt-0">
              {archiveList.showing
                .replace("{shown}", formatNumber(Math.min(monthlyReportsVisible, monthlyReportsNewestFirst.length), locale))
                .replace("{total}", formatNumber(monthlyReportsNewestFirst.length, locale))}
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {monthlyReportsNewestFirst.slice(0, monthlyReportsVisible).map((report) => (
              <article
                key={`${report.year}-${report.month}`}
                className="elite-monthly-card rounded-xl border border-gold/18 bg-black/30 p-4 transition hover:border-gold/30 md:p-5"
              >
                <p className="text-xs font-black uppercase tracking-[0.22em] text-gold">{localizedReportStatus(report, historyCopy)}</p>
                <h3 className="mt-3 font-serif text-2xl tracking-[-0.04em] text-paper md:text-3xl">
                  {reportMonthLabel(report, locale)}
                </h3>
                <div className="mt-5 grid gap-2.5">
                  <Info label={historyCopy.signals} value={formatNumber(report.signals, locale)} />
                  <Info label={archiveList.pips} value={localizedPipResult(report.result, report.pips, locale, archiveList.pips)} />
                  <Info
                    label={historyCopy.assets}
                    value={formatMonthlyAssetsPreview(report.assets, locale)}
                  />
                </div>
                <a
                  href={monthlyCardHref(report)}
                  className="mt-5 flex w-full min-h-[var(--vi-touch-min,3rem)] items-center justify-center border border-gold/28 px-4 py-3 text-center text-xs font-bold uppercase tracking-[0.16em] text-paper transition hover:border-gold hover:bg-gold hover:text-ink"
                >
                  {historyCopy.viewReport}
                </a>
              </article>
            ))}
          </div>
          {monthlyReportsVisible < monthlyReportsNewestFirst.length ? (
            <button
              type="button"
              onClick={() => setMonthlyReportsVisible((n) => n + ELITE_MONTHLY_LOAD_MORE)}
              className="mt-6 w-full rounded-lg border border-dashed border-gold/35 bg-black/30 px-5 py-4 text-center transition hover:border-gold hover:bg-gold/[0.08]"
            >
              <span className="block text-xs font-black uppercase tracking-[0.18em] text-gold">
                {archiveList.more}
              </span>
              <span className="mt-1 block text-[11px] text-paper/45">
                {archiveList.remaining.replace("{remaining}", formatNumber(monthlyReportsNewestFirst.length - monthlyReportsVisible, locale))}
              </span>
            </button>
          ) : null}
        </div>
      </section> : null}

      <section className="border-y border-white/8 bg-white/[0.025] px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl">
          <SectionHeader eyebrow="2018 - 2026" title={copy.timelineTitle} text={copy.timelineText} />

          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {timelineStats.map((stat) => (
              <div key={stat.label} className="border border-gold/18 bg-black/45 p-5 shadow-[0_0_38px_rgba(201,155,62,0.05)]">
                <p className="font-mono text-3xl font-black tracking-[-0.05em] text-gold md:text-4xl">{stat.value}</p>
                <p className="mt-2 text-xs font-black uppercase tracking-[0.18em] text-paper/58">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.4fr_0.6fr] lg:items-start">
            <div className="relative border border-white/10 bg-black/35 p-5 md:p-6">
              <div className="absolute bottom-8 left-[35px] top-8 w-px bg-gradient-to-b from-gold/70 via-gold/22 to-rise/65" />
              <div className="relative grid gap-1">
                {timelineEvents.map((item, index) => {
                  const isActive = item.year === selectedTimelineEvent.year;
                  const isLast = index === timelineEvents.length - 1;
                  const dotClass = item.tone === "green" ? "border-rise bg-rise shadow-[0_0_22px_rgba(22,163,74,0.22)]" : "border-gold bg-gold shadow-[0_0_22px_rgba(201,155,62,0.22)]";
                  const itemTone = item.tone === "green" ? "text-rise" : "text-gold";

                  return (
                    <button
                      key={item.year}
                      type="button"
                      onClick={() => setSelectedTimelineYear(item.year)}
                      className={["group relative grid w-full grid-cols-[38px_1fr] gap-4 py-3 text-left transition", isActive ? "translate-x-1" : "hover:translate-x-1"].join(" ")}
                      aria-label={"Ver marco de " + item.year + ": " + item.title}
                    >
                      <span className={["relative z-10 mt-1 h-4 w-4 rounded-full border-2 transition", isActive ? dotClass : "border-gold/50 bg-black group-hover:border-gold"].join(" ")} />
                      <span className="min-w-0 pb-4">
                        <span className={["font-mono text-2xl font-black tracking-[-0.04em] transition", isActive ? itemTone : "text-paper/78 group-hover:text-gold"].join(" ")}>{item.year}</span>
                        <span className="mt-1 block text-sm font-black uppercase leading-5 tracking-[0.12em] text-paper">{item.shortTitle}</span>
                        {!isLast && <span className="mt-4 block h-px w-full bg-gradient-to-r from-white/14 to-transparent" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.article
              key={selectedTimelineEvent.year}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="terminal-module sticky top-28 min-h-[520px] overflow-hidden border border-gold/22 bg-black/55 p-7 shadow-[0_0_80px_rgba(201,155,62,0.08)] md:p-10"
            >
              <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
              <div className="absolute -bottom-28 left-8 h-64 w-64 rounded-full bg-rise/8 blur-3xl" />
              <div className="relative flex min-h-[460px] flex-col justify-between">
                <div>
                  <p className={["font-mono text-6xl font-black tracking-[-0.06em] md:text-7xl", selectedTimelineEvent.tone === "green" ? "text-rise" : "text-gold"].join(" ")}>
                    {selectedTimelineEvent.year}
                  </p>
                  <h3 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.02] tracking-[-0.05em] text-paper md:text-6xl">{selectedTimelineEvent.title}</h3>
                </div>

                <div className="mt-8 grid gap-4">
                  {[
                    { label: "Resumo", value: selectedTimelineEvent.summary, icon: "01", tone: "gold" },
                    { label: "Marco principal", value: selectedTimelineEvent.marker, icon: "02", tone: "gold" },
                    { label: "Contexto", value: selectedTimelineEvent.context, icon: "03", tone: "neutral" },
                    { label: "Impacto", value: selectedTimelineEvent.impact, icon: "04", tone: "green" },
                    { label: "Resultado", value: selectedTimelineEvent.result, icon: "05", tone: "green" },
                  ].map((block) => (
                    <div
                      key={block.label}
                      className={[
                        "grid gap-4 border p-5 md:grid-cols-[58px_1fr] md:p-6",
                        block.tone === "green" ? "border-rise/18 bg-rise/[0.055]" : block.tone === "gold" ? "border-gold/18 bg-gold/[0.045]" : "border-white/10 bg-white/[0.028]",
                      ].join(" ")}
                    >
                      <div className={["flex h-12 w-12 items-center justify-center border font-mono text-xs font-black", block.tone === "green" ? "border-rise/30 text-rise" : block.tone === "gold" ? "border-gold/30 text-gold" : "border-white/15 text-paper/62"].join(" ")}>{block.icon}</div>
                      <div>
                        <p className={["text-[10px] font-black uppercase tracking-[0.22em]", block.tone === "green" ? "text-rise" : block.tone === "gold" ? "text-gold" : "text-paper/58"].join(" ")}>{block.label}</p>
                        <p className="mt-3 text-sm leading-7 text-paper/80 md:text-base md:leading-8">{block.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.article>
          </div>

          <div className="mt-8 border border-gold/18 bg-black/45 p-6 shadow-[0_0_50px_rgba(201,155,62,0.05)] md:p-8">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-gold">De sinais ao vivo a uma estrutura global</p>
            <p className="mt-4 max-w-5xl text-sm leading-8 text-paper/70 md:text-base">
              {"A linha do tempo mostra a evolu\u00e7\u00e3o do Varejo Investidor desde o in\u00edcio dos sinais Elite em 2018 at\u00e9 a expans\u00e3o internacional. O hist\u00f3rico operacional, as experi\u00eancias institucionais, as parcerias e o crescimento da comunidade formam a base da metodologia atual."}
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl">
          <SectionHeader eyebrow="Método" title={copy.depthTitle} text={copy.depthText} />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {copy.depthCards.map((card, index) => (
              <article key={card.title} className="border border-white/10 bg-white/[0.03] p-6">
                <p className="font-mono text-xl font-black text-gold">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 font-serif text-2xl tracking-[-0.03em] text-paper">{card.title}</h3>
                <p className="mt-4 text-sm leading-7 text-paper/62">{card.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/8 bg-white/[0.025] px-5 py-14 md:px-8 md:py-18">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <SectionHeader eyebrow="FXPro" title={copy.brokerTitle} text={copy.brokerText} />
            <div className="terminal-module border border-gold/20 bg-black/35 p-6 shadow-[0_0_50px_rgba(198,153,74,0.06)]">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-gold">Forex</p>
              <h3 className="mt-4 font-serif text-3xl tracking-[-0.04em] text-paper md:text-4xl">{fxproButtonLabels[locale]}</h3>
              <p className="mt-4 leading-7 text-paper/66">{copy.brokerBannerText}</p>
              <a href={fxproLinks[locale]} target="_blank" rel="noopener noreferrer" className="premium-button-gold mt-6 inline-flex w-full items-center justify-center border border-gold bg-gold px-5 py-4 text-center text-xs font-black uppercase tracking-[0.16em] text-ink transition hover:-translate-y-0.5 md:w-auto">{copy.brokerButton}</a>
            </div>
          </div>
        </div>
      </section>

      <ForexBrokerBannerWide language={locale} />

      <section className="px-5 py-14 md:px-8 md:py-18">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="relative mx-auto max-w-7xl overflow-hidden border border-gold/26 bg-ink px-6 py-14 text-center text-paper shadow-premium md:px-10 md:py-18">
          <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/12 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">Elite</p>
            <h2 className="mx-auto mt-5 max-w-4xl font-serif text-4xl leading-[1.05] tracking-[-0.045em] md:text-6xl">{copy.ctaTitle}</h2>
            <EditorialCardIllustration name="analysis" />
            <p className="mx-auto mt-5 max-w-3xl leading-8 text-paper/72">{copy.ctaText}</p>
            <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="premium-button-gold mt-8 inline-block w-full max-w-md border border-gold bg-gold px-6 py-4 text-center text-sm font-black uppercase tracking-[0.16em] text-ink transition hover:-translate-y-0.5">{copy.ctaButton}</a>
          </div>
        </motion.div>
      </section>

      <section className="px-5 pb-12 md:px-8 md:pb-16">
        <div className="mx-auto max-w-7xl border border-white/10 bg-white/[0.03] p-5 text-sm leading-7 text-paper/64">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-gold">Disclaimer</p>
          <p className="mt-3">{copy.disclaimer}</p>
        </div>
      </section>

      <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
    </main>
  );
}

function HistoryMetric({ label, value, signed }: { label: string; value: string; signed?: boolean }) {
  const tone = !signed ? undefined : /^\+/.test(value.trim()) ? "positive" : /^[-−]/.test(value.trim()) ? "negative" : "neutral";
  return (
    <div className={chartStyles.summaryMetric}>
      <dt>{label}</dt>
      <dd data-result-tone={tone}>{value}</dd>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-white/10 bg-black/30 p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-paper/46">{label}</p>
      <p className="mt-2 break-words font-mono text-sm font-black text-paper">{value}</p>
    </div>
  );
}

function OperationsStat({ label, value, mark, tone = "default" }: { label: string; value: string; mark: FinanceMark; tone?: "default" | "gold" | "rise" }) {
  const border = tone === "gold" ? "border-gold/25" : tone === "rise" ? "border-rise/25" : "border-white/10";
  return (
    <div className={`flex min-w-0 items-center gap-3 rounded border ${border} bg-black/35 px-4 py-3`}>
      <FinanceCardMark kind={mark} className="!size-9 [&>svg]:size-5" />
      <div className="min-w-0">
        <p className="break-words text-[10px] font-black uppercase tracking-[0.18em] text-paper/45">{label}</p>
        <p className="mt-1 break-words font-mono text-2xl font-black text-paper">{value}</p>
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  emphasize,
  accent,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  accent?: "rise" | "fall";
}) {
  const valueTone = accent === "rise" ? "positive" : accent === "fall" ? "negative" : "neutral";
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[color:var(--chart-line)] pb-2 last:border-0 last:pb-0">
      <dt className="text-xs text-[color:var(--chart-muted)]">{label}</dt>
      <dd className={`font-mono tabular-nums ${emphasize ? "text-lg font-black" : "text-sm font-bold"}`} data-result-tone={valueTone}>{value}</dd>
    </div>
  );
}

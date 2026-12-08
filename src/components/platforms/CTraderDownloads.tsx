import { isSupportedLocale, translations, type Locale } from "../../i18n";
import s from "./platformEditorial.module.css";

export function CTraderDownloads({ locale }: { locale: Locale }) {
  const lang = locale === "pt" || locale === "es" ? locale : "en";
  const copy = {
    pt: {
      title: "Baixe o FxPro cTrader",
      free: "100% gratuito para baixar e usar, sem mensalidade da plataforma.",
      desktop: "Download oficial para computador",
      ios: "Baixar na App Store",
      android: "Baixar no Google Play",
      web: "Abrir no navegador, sem instalar",
      connect: "Como vincular sua conta FxPro",
      steps: [
        "Abra uma conta na FxPro ou entre no FxPro Direct se já tiver cadastro. Na área de contas, crie ou selecione uma conta de negociação cTrader, demo ou real.",
        "No FxPro cTrader, entre com o cTrader ID (cTID) associado ao e-mail da conta. Se precisar ativar o ID, siga as instruções que a corretora enviar por e-mail.",
        "No seletor de contas do cTrader, confira o número da conta FxPro e se ela aparece como demo ou real antes de usar a plataforma.",
      ],
      demo: "A conta demo usa saldo virtual e não exige depósito. Para operar na conta real, aplicam-se verificação, regras e disponibilidade da corretora.",
      risk: "Sem mensalidade não significa negociação sem custos: operações reais podem ter spread, comissão e swap, conforme a conta e o ativo. CFDs alavancados envolvem risco de perda.",
      cta: "Abrir conta FxPro",
      guide: "Consultar instruções oficiais",
    },
    en: {
      title: "Download FxPro cTrader", free: "100% free to download and use, with no platform subscription fee.",
      desktop: "Official desktop download", ios: "Download on the App Store", android: "Get it on Google Play", web: "Open in your browser, no installation",
      connect: "How to connect your FxPro account",
      steps: [
        "Open an FxPro account or sign into FxPro Direct if you already have one. In Accounts, create or select a demo or live cTrader trading account.",
        "In FxPro cTrader, sign in with the cTrader ID (cTID) associated with the account email. Follow the broker’s email instructions if your ID needs activation.",
        "In the cTrader account selector, verify the FxPro account number and whether it is demo or live before using the platform.",
      ],
      demo: "A demo account uses virtual funds and requires no deposit. Live accounts are subject to broker verification, terms and availability.",
      risk: "No subscription does not mean cost-free trading: spreads, commissions and swaps may apply to live trades depending on the account and instrument. Leveraged CFDs carry a risk of loss.",
      cta: "Open an FxPro account", guide: "Read the official instructions",
    },
    es: {
      title: "Descarga FxPro cTrader", free: "100 % gratis para descargar y usar, sin cuota mensual de la plataforma.",
      desktop: "Descarga oficial para ordenador", ios: "Descargar en App Store", android: "Descargar en Google Play", web: "Abrir en el navegador, sin instalar",
      connect: "Cómo vincular tu cuenta FxPro",
      steps: [
        "Abre una cuenta en FxPro o inicia sesión en FxPro Direct si ya estás registrado. En Cuentas, crea o selecciona una cuenta de trading cTrader, demo o real.",
        "En FxPro cTrader, inicia sesión con el cTrader ID (cTID) asociado al correo de la cuenta. Si necesitas activarlo, sigue las instrucciones que el bróker envíe por correo.",
        "En el selector de cuentas de cTrader, verifica el número de cuenta FxPro y si es demo o real antes de utilizar la plataforma.",
      ],
      demo: "La cuenta demo usa saldo virtual y no requiere depósito. Las cuentas reales están sujetas a la verificación, condiciones y disponibilidad del bróker.",
      risk: "Sin cuota mensual no significa operar sin gastos: las operaciones reales pueden tener diferencial, comisión y swap, según la cuenta y el instrumento. Los CFD apalancados conllevan riesgo de pérdida.",
      cta: "Abrir cuenta FxPro", guide: "Consultar las instrucciones oficiales",
    },
  }[lang];
  const fxpro = translations[isSupportedLocale(locale) ? locale : "en"].brokers.forex.link;
  const desktop = `https://${lang === "en" ? "www" : lang}.fxpro.com/trading-platforms/ctrader`;
  const devices = [
    { name: "Windows / macOS", label: copy.desktop, href: desktop, path: "M3 4h18v12H3z M12 16v4 M8 20h8 M12 7v5 M9 10l3 3 3-3" },
    { name: "Android", label: copy.android, href: "https://play.google.com/store/apps/details?id=com.fxproctrader.ct", path: "M5 4l15 8-15 8z M5 4l9 8-9 8" },
    { name: "iPhone / iPad", label: copy.ios, href: `https://apps.apple.com/${lang === "pt" ? "br" : lang === "es" ? "es" : "gb"}/app/fxpro-ctrader/id838925664`, path: "M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z M10 18h4 M12 7v6 M9 10l3 3 3-3" },
  ];
  return (
    <section id="downloads-ctrader" className={`${s.wrap} ${s.section} ${s.rule} ${s.anchor}`} aria-labelledby="ctrader-download-title" lang={lang === "pt" ? "pt-BR" : lang} dir="ltr">
      <h2 id="ctrader-download-title" className={s.heading}>{copy.title}</h2>
      <p className={s.lead}><strong>{copy.free}</strong></p>
      <div className={`${s.grid} mt-5`}>
        {devices.map(({name,label,href,path}) => (
          <article className={s.card} key={name}>
            <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
            <h3 className={s.cardTitle}>{name}</h3>
            <div className={s.actions}><a href={href} target="_blank" rel="noopener noreferrer" className={s.button}>{label} <span aria-hidden="true">↗</span></a></div>
          </article>
        ))}
      </div>
      <a className={`${s.link} mt-4 inline-block`} href="https://ct.fxpro.com/" target="_blank" rel="noopener noreferrer">{copy.web} <span aria-hidden="true">↗</span></a>
      <h3 className={`${s.cardTitle} mt-8`}>{copy.connect}</h3>
      <ol role="list" className={`${s.grid} ${s.steps} mt-4`}>
        {copy.steps.map(step => <li key={step} className={s.callout}>{step}</li>)}
      </ol>
      <p className={`${s.copy} mt-4`}>{copy.demo}</p>
      <p className={`${s.copy} mt-2`}>{copy.risk}</p>
      <div className={s.actions}>
        <a href={fxpro} target="_blank" rel="noopener noreferrer sponsored" className={s.button}>{copy.cta} <span aria-hidden="true">↗</span></a>
        <a href="https://www.fxpro.com/help-section/faq" target="_blank" rel="noopener noreferrer" className={s.secondary}>{copy.guide} <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

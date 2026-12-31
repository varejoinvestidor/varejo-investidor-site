import { FaqEditorialHeading } from "../FaqEditorialArt";
import { localizedPath, verifiedLocalizedPath } from "../../i18n/routing";
import { isLimitedWebsiteLocale, localeToHtmlLang, type Locale } from "../../i18n/locales";
import { servicesLocaleCopy } from "./servicesLocaleCopy";

type FaqGroup = {
  title: string;
  href: string;
  link: string;
  items: readonly (readonly [question: string, answer: string])[];
};

const pt: readonly FaqGroup[] = [
  {
    title: "Canal Elite Harpia", href: "/sinais", link: "Ver os planos do Elite",
    items: [
      ["O que a assinatura inclui?", "A oferta reúne sinais ao vivo no WhatsApp, análises de mercado e aulas gravadas. Confira os períodos e as condições de assinatura na página do Elite."],
      ["O Canal Elite executa as operações por mim?", "Não. O canal comunica sinais e análises; cabe ao assinante decidir se vai operar e executar a ordem na sua própria conta. Sinais não garantem ganhos."],
    ],
  },
  {
    title: "Canal Formiga", href: "/canais-whatsapp", link: "Ver os canais do WhatsApp",
    items: [
      ["Preciso pagar para entrar no Canal Formiga?", "Não. O canal oferece conteúdo gratuito no WhatsApp, com educação financeira, análises econômicas e atualizações de mercado."],
      ["O Canal Formiga inclui a assinatura Elite?", "Não. O Formiga é a porta de entrada gratuita. O Elite é uma assinatura separada, com sua própria oferta de sinais, análises e aulas."],
    ],
  },
  {
    title: "Varejo Investidor Select", href: "/select#perguntas-frequentes", link: "Ver mais sobre o Select",
    items: [
      ["Qual é a proposta do Select?", "O Select é uma estrutura operacional com automação e acompanhamento para acessar mercados globais sem executar manualmente cada operação. A elegibilidade e as condições dependem da avaliação e do contrato."],
      ["Onde ficam os meus recursos?", "Os recursos permanecem em uma conta de sua titularidade junto à instituição financeira utilizada. A custódia e a movimentação seguem as regras da instituição. A estrutura não elimina o risco de perdas."],
    ],
  },
  {
    title: "Varejo Investidor Private", href: "/private#perguntas-frequentes", link: "Ver mais sobre o Private",
    items: [
      ["Qual é a diferença entre Private e Select?", "O Private foca a organização e o acompanhamento do patrimônio, incluindo exposição por moedas, instituições e riscos. O Select tem foco na estrutura operacional para acesso aos mercados."],
      ["Preciso transferir meu patrimônio para o Varejo Investidor?", "Não. No Private, os recursos permanecem sob sua titularidade nas instituições financeiras escolhidas. O escopo do acompanhamento é definido individualmente."],
    ],
  },
  {
    title: "Mentoria Individual 4 horas", href: "#mentoria-4h", link: "Ver a Mentoria 4h na seção de mentorias",
    items: [
      ["Qual é o foco das 4 horas?", "O atendimento individual é voltado ao diagnóstico do perfil, à leitura de mercado, ao risco operacional e ao direcionamento estratégico."],
      ["Ela tem o mesmo escopo da Mentoria 10 horas?", "Não. A opção de 4 horas é focada no diagnóstico e direcionamento. A de 10 horas dá mais espaço à construção de método e à organização operacional."],
    ],
  },
  {
    title: "Mentoria Individual 10 horas", href: "#mentoria-10h", link: "Ver a Mentoria 10h na seção de mentorias",
    items: [
      ["O que é trabalhado na Mentoria 10 horas?", "O acompanhamento individual aborda construção de método, organização operacional, leitura de cenário e posicionamento global."],
      ["É uma assinatura de sinais?", "Não. É uma mentoria individual. O Canal Elite é a oferta de assinatura de sinais e análises."],
    ],
  },
  {
    title: "Consultoria Gold", href: "#consultoria-gold", link: "Ver a Consultoria Gold na seção de consultorias",
    items: [
      ["Qual é a duração da Consultoria Gold?", "A opção anunciada soma 30 horas ao longo de 6 meses."],
      ["Que temas a Gold aborda?", "O foco é estruturação financeira e patrimonial, visão global, gestão de risco e planejamento estratégico."],
    ],
  },
  {
    title: "Consultoria Platinum", href: "#consultoria-platinum", link: "Ver a Consultoria Platinum na seção de consultorias",
    items: [
      ["Qual é a duração da Consultoria Platinum?", "A opção anunciada é anual e soma 58 horas."],
      ["Como a Platinum se diferencia da Gold?", "Além do horizonte mais longo, a Platinum inclui sucessão e proteção de capital no escopo de planejamento patrimonial e expansão estratégica."],
    ],
  },
  {
    title: "Domine o Ichimoku", href: "#domine-ichimoku", link: "Conhecer o ebook",
    items: [
      ["O produto é só um e-book?", "O produto reúne ebook, aulas disponíveis, estudos de caso e exercícios práticos. Está liberado em português por R$ 79,90, em pagamento único, pela Lastlink."],
      ["O que o material ensina?", "O conteúdo explica os componentes do Ichimoku e como usá-los para ler tendência, suporte, resistência, momento e contexto de mercado. É material educacional, não um serviço de sinais."],
    ],
  },
];

const en: readonly FaqGroup[] = [
  {
    title: "Elite Harpia Channel", href: "/sinais", link: "View Elite plans",
    items: [
      ["What does the subscription include?", "The offer includes live WhatsApp signals, market analysis and recorded lessons. See the Elite page for available subscription terms."],
      ["Does Elite place trades for me?", "No. The channel publishes signals and analysis. Subscribers decide whether to trade and are responsible for execution in their own accounts. Signals do not guarantee returns."],
    ],
  },
  {
    title: "Formiga Channel", href: "/canais-whatsapp", link: "View WhatsApp channels",
    items: [
      ["Is the Formiga Channel free?", "Yes. It offers financial education, economic analysis and market updates on WhatsApp at no charge."],
      ["Does Formiga include Elite?", "No. Formiga is the free entry point; Elite is a separate subscription with its own signals, analysis and lessons."],
    ],
  },
  {
    title: "Varejo Investidor Select", href: "/select#perguntas-frequentes", link: "Learn more about Select",
    items: [
      ["What is Select designed for?", "Select combines operational automation and oversight for global-market access without placing every trade manually. Eligibility and terms depend on assessment and the agreement."],
      ["Who holds my funds?", "Funds remain in an account in your name at the financial institution used. The institution’s rules govern custody and transfers. The structure does not eliminate the risk of losses."],
    ],
  },
  {
    title: "Varejo Investidor Private", href: "/private#perguntas-frequentes", link: "Learn more about Private",
    items: [
      ["How is Private different from Select?", "Private focuses on organizing and monitoring wealth across currencies, institutions and risks. Select focuses on the operational structure for market access."],
      ["Do I transfer my assets to Varejo Investidor?", "No. In Private, assets remain in your name at the financial institutions you choose. The scope of monitoring is agreed individually."],
    ],
  },
];

const es: readonly FaqGroup[] = [
  {
    title: "Canal Elite Harpia", href: "/sinais", link: "Ver los planes de Elite",
    items: [
      ["¿Qué incluye la suscripción?", "La oferta incluye señales en directo por WhatsApp, análisis de mercado y clases grabadas. Consulta los planes y sus condiciones en la página de Elite."],
      ["¿Elite ejecuta las operaciones por mí?", "No. El canal publica señales y análisis. Cada suscriptor decide si opera y ejecuta sus órdenes en su propia cuenta. Las señales no garantizan ganancias."],
    ],
  },
  {
    title: "Canal Formiga", href: "/canais-whatsapp", link: "Ver los canales de WhatsApp",
    items: [
      ["¿El Canal Formiga es gratuito?", "Sí. Ofrece educación financiera, análisis económico y noticias de mercado por WhatsApp sin costo."],
      ["¿Formiga incluye Elite?", "No. Formiga es el canal gratuito. Elite es una suscripción independiente con sus propias señales, análisis y clases."],
    ],
  },
  {
    title: "Varejo Investidor Select", href: "/select#perguntas-frequentes", link: "Consultar más sobre Select",
    items: [
      ["¿Cuál es el enfoque de Select?", "Select combina automatización operativa y seguimiento para acceder a mercados globales sin ejecutar cada operación manualmente. La elegibilidad y las condiciones dependen de la evaluación y del contrato."],
      ["¿Dónde se mantienen mis fondos?", "Los fondos permanecen en una cuenta a tu nombre en la entidad financiera utilizada. La custodia y las transferencias siguen las normas de esa entidad. La estructura no elimina el riesgo de pérdidas."],
    ],
  },
  {
    title: "Varejo Investidor Private", href: "/private#perguntas-frequentes", link: "Consultar más sobre Private",
    items: [
      ["¿En qué se diferencia Private de Select?", "Private se centra en organizar y hacer seguimiento del patrimonio en distintas monedas e instituciones, considerando sus riesgos. Select se centra en la estructura operativa de acceso a los mercados."],
      ["¿Tengo que transferir mi patrimonio a Varejo Investidor?", "No. En Private los activos permanecen a tu nombre en las entidades financieras que elijas. El alcance del seguimiento se define individualmente."],
    ],
  },
];

const copy = {
  pt: { heading: "Perguntas frequentes sobre os serviços", intro: "Compare o que cada oferta inclui e encontre a página certa para conferir as condições.", groups: pt },
  en: { heading: "Frequently asked questions about our services", intro: "Compare what each offer includes and find where to check its terms.", groups: en },
  es: { heading: "Preguntas frecuentes sobre los servicios", intro: "Compara qué incluye cada oferta y encuentra dónde consultar sus condiciones.", groups: es },
};

export function ServicesFaq({ locale }: { locale: Locale }) {
  const language = isLimitedWebsiteLocale(locale) || locale === "pt" || locale === "es" ? locale : "en";
  const { heading, intro, groups } = isLimitedWebsiteLocale(language) ? servicesLocaleCopy[language].faq : copy[language];
  return (
    <section id="perguntas-frequentes" aria-labelledby="services-faq-title" lang={isLimitedWebsiteLocale(language) ? localeToHtmlLang(language) : language} dir="ltr" className="scroll-mt-28 border-y border-gold/[0.16] bg-ink px-5 py-14 text-paper md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <FaqEditorialHeading art="trio">
          <h2 id="services-faq-title" className="font-serif text-3xl leading-tight md:text-5xl">{heading}</h2>
          <p className="mt-3 max-w-2xl leading-7 text-paper/[0.72]">{intro}</p>
        </FaqEditorialHeading>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {groups.map((group, index) => {
            const titleId = `services-faq-group-${index + 1}`;
            const [path, hash] = group.href.split("#");
            const href = path && path !== "/canais-whatsapp"
              ? isLimitedWebsiteLocale(locale) ? verifiedLocalizedPath(path, locale) : localizedPath(path, locale)
              : group.href;
            const linkWithAnchor = href && path && hash ? `${href}#${hash}` : href;
            return (
              <article key={group.title} aria-labelledby={titleId} className="min-w-0 border border-gold/[0.22] bg-paper/[0.03] px-4 py-5 sm:px-6">
                <h3 id={titleId} className="font-serif text-2xl leading-tight">{group.title}</h3>
                <div className="mt-4">
                  {group.items.map(([question, answer]) => (
                    <details key={question} className="border-t border-gold/[0.18]">
                      <summary className="min-h-11 cursor-pointer break-words py-3 text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{question}</summary>
                      <p className="pb-4 text-sm leading-7 text-paper/[0.72]">{answer}</p>
                    </details>
                  ))}
                </div>
                {linkWithAnchor ? <a href={linkWithAnchor} className="mt-2 inline-flex min-h-11 items-center py-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{group.link}</a> : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import type { Locale } from "../../i18n";
import type { EtfScene, EtfSceneState } from "../../data/etfSceneCopy";
import { MarketEditorialScene } from "../markets/EtfEditorialScene";
import { EditorialCardIllustration } from "../EditorialCardIllustration";

const step = (label: string, headline: string, detail: string, ...items: [string, string][]): EtfSceneState => ({
  label, headline, detail, items: items.map(([label, value]) => ({ label, value })),
});

const pt: readonly EtfScene[] = [
  {
    kind: "flow",
    title: "Da sua audiência à operação do Varejo",
    summary: "Percorra um exemplo de parceria para ver quem faz o quê.",
    states: [
      step("Divulgação", "O público vem do seu marketing",
        "Por exemplo, você publica um vídeo educativo e convida os interessados para o seu canal. A estratégia, a frequência e o custo da divulgação são seus.",
        ["Afiliado", "Cria conteúdo e atrai o público"], ["Canal próprio", "Recebe a audiência"], ["Varejo Investidor", "Não substitui o seu marketing"]),
      step("Oferta", "Seu link conecta a audiência ao produto",
        "Se alguém quiser avançar, explique a oferta e encaminhe o interessado pelo link individual, seguindo as regras do programa.",
        ["Afiliado", "Apresenta a oferta com clareza"], ["Link individual", "Permite atribuir vendas elegíveis"], ["Varejo Investidor", "Faz a entrega do produto contratado"]),
    ],
  },
  {
    kind: "grid",
    title: "Como um canal gratuito pode evoluir",
    summary: "Adaptar um formato não é copiar uma audiência nem republicar conteúdo restrito.",
    states: [
      step("Começar local", "Seu canal, seu público",
        "Você pode criar um canal gratuito inspirado no formato Formiga ou Lobo e adaptá-lo ao idioma, à rotina e aos interesses da sua audiência.",
        ["Formiga", "Educação financeira e hábitos"], ["Lobo", "Contexto de mercado e método"], ["Afiliado", "Criação, distribuição e relacionamento"]),
      step("Propor expansão", "Uma oportunidade para avaliar juntos",
        "Se houver tração, apresente uma proposta para outro idioma, cidade ou comunidade. Atuar em nome da marca exige alinhamento prévio.",
        ["Proposta", "Público e objetivo definidos"], ["Piloto", "Formato e divulgação planejados"], ["Expansão", "Escopo avaliado e combinado"]),
    ],
  },
];

const en: readonly EtfScene[] = [
  {
    kind: "flow",
    title: "From your audience to Varejo’s operations",
    summary: "Explore a partnership example to see who is responsible for each step.",
    states: [
      step("Promotion", "Your marketing brings the audience",
        "For example, you publish an educational video and invite interested people to your channel. You set the strategy, frequency and budget.",
        ["Affiliate", "Creates content and grows the audience"], ["Own channel", "Welcomes the audience"], ["Varejo Investidor", "Does not replace your marketing"]),
      step("Offer", "Your link connects your audience with the product",
        "If someone wants to take the next step, explain the offer and share your individual link under the program rules.",
        ["Affiliate", "Explains the offer clearly"], ["Individual link", "Supports attribution of eligible sales"], ["Varejo Investidor", "Delivers the purchased product"]),
    ],
  },
  {
    kind: "grid",
    title: "How a free channel can grow",
    summary: "Adapting a format is not copying an audience or republishing restricted content.",
    states: [
      step("Start locally", "Your channel, your audience",
        "You can create a free channel inspired by Formiga or Lobo and adapt it to your audience’s language, routine and interests.",
        ["Formiga", "Financial education and habits"], ["Lobo", "Market context and method"], ["Affiliate", "Content, distribution and community"]),
      step("Propose expansion", "An opportunity to review together",
        "If the approach gains traction, propose another language, city or community. Operating on behalf of the brand requires prior agreement.",
        ["Proposal", "Define the audience and goal"], ["Pilot", "Plan the format and promotion"], ["Expansion", "Review and agree on the scope"]),
    ],
  },
];

export function PartnerEditorialVisuals({ locale, area, productHref }: {
  locale: Locale;
  area: "hero" | "affiliate" | "expansion" | "product";
  productHref?: string;
}) {
  if (area === "hero") {
    return (
      <div data-partner-art="hero" className="partners-visual-card min-w-0">
        <Image src="/banners/partners/hero.webp" width={720} height={480} alt="" priority unoptimized
          className="mx-auto block h-auto w-full max-w-[36rem] object-contain" />
      </div>
    );
  }
  if (area === "product") {
    return <EditorialCardIllustration name={productHref === "/sinais" ? "analysis" : productHref === "/educacao" ? "study" : "conversation"} compact />;
  }
  const index = area === "affiliate" ? 0 : 1;
  return (
    <div className="mt-8 min-w-0">
      {area === "expansion" ? (
        <Image src="/banners/partners/growth.webp" width={540} height={360} alt="" loading="lazy" unoptimized
          data-partner-art="growth" className="mx-auto mb-6 block h-auto max-h-60 w-full max-w-md object-contain" />
      ) : null}
      <MarketEditorialScene scene={(locale === "pt" ? pt : en)[index]} index={index} locale={locale} slug="partners" />
    </div>
  );
}

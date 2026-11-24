import { EliteLocaleReport } from "../../src/elite/EliteLocaleReport";

export const metadata = {
  title: "Relatórios Elite desde 2018 | Varejo Investidor",
  description:
    "Acompanhe o histórico do Canal Elite do Varejo Investidor desde agosto de 2018, com mais de 4.500 sinais ao vivo no WhatsApp, relatórios mensais e resultados consolidados.",
};

export const revalidate = 60;

export default function RelatorioElitePage() {
  return <EliteLocaleReport locale="pt" />;
}

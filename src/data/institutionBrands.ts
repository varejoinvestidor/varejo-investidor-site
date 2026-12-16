export type InstitutionBrand = {
  name: string;
  domain: string;
  icon: string;
  historical?: boolean;
};

export const brazilInstitutionBrands: InstitutionBrand[] = [
  { name: "Itaú Private", domain: "itau.com.br", icon: "itau" },
  { name: "BTG Pactual", domain: "btgpactual.com", icon: "btg" },
  { name: "XP Private", domain: "xpi.com.br", icon: "xp" },
  { name: "Bradesco", domain: "bradesco.com.br", icon: "bradesco" },
  { name: "Santander", domain: "santander.com.br", icon: "santander" },
  { name: "Safra", domain: "safra.com.br", icon: "safra" },
  { name: "Banco do Brasil", domain: "bb.com.br", icon: "bb" },
  { name: "Caixa Econômica Federal", domain: "caixa.gov.br", icon: "caixa" },
  { name: "Inter", domain: "inter.co", icon: "inter" },
  { name: "Nubank", domain: "nubank.com.br", icon: "nubank" },
];

export const globalInstitutionBrands: InstitutionBrand[] = [
  { name: "Morgan Stanley", domain: "morganstanley.com", icon: "morgan-stanley" },
  { name: "J.P. Morgan", domain: "jpmorgan.com", icon: "jp-morgan" },
  { name: "Goldman Sachs", domain: "goldmansachs.com", icon: "goldman-sachs" },
  { name: "UBS", domain: "ubs.com", icon: "ubs" },
  { name: "Credit Suisse", domain: "credit-suisse.com", icon: "credit-suisse", historical: true },
  { name: "Interactive Brokers", domain: "interactivebrokers.com", icon: "interactive-brokers" },
  { name: "Charles Schwab", domain: "schwab.com", icon: "charles-schwab" },
  { name: "Binance", domain: "binance.com", icon: "binance" },
  { name: "Nomad", domain: "nomadglobal.com", icon: "nomad" },
  { name: "Avenue", domain: "avenue.us", icon: "avenue" },
  { name: "Citi", domain: "citigroup.com", icon: "citi" },
  { name: "HSBC", domain: "hsbc.com", icon: "hsbc" },
];

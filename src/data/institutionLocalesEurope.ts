/** Illustrative local names, not a ranking or a statement of availability. */
export const institutionLocalesEurope = {
  fr: {
    label: "Institutions francophones",
    markets: "France et Canada (Québec)",
    brands: [
      { name: "BNP Paribas (France)", domain: "bnpparibas.com", icon: "locale-eu/bnp" },
      { name: "Société Générale (France)", domain: "societegenerale.com", icon: "locale-eu/societe-generale" },
      { name: "Desjardins (Canada)", domain: "desjardins.com", icon: "locale-eu/desjardins" },
    ],
  },
  it: {
    label: "Istituzioni in Italia",
    markets: "Italia",
    brands: [
      { name: "Intesa Sanpaolo", domain: "intesasanpaolo.com", icon: "locale-eu/intesa" },
      { name: "UniCredit", domain: "unicredit.it", icon: "locale-eu/unicredit" },
      { name: "FinecoBank", domain: "finecobank.com", icon: "locale-eu/fineco" },
    ],
  },
  de: {
    label: "Institute in Deutschland",
    markets: "Deutschland",
    brands: [
      { name: "Deutsche Bank", domain: "db.com", icon: "locale-eu/deutsche-bank" },
      { name: "Commerzbank", domain: "commerzbank.de", icon: "locale-eu/commerzbank" },
    ],
  },
  pl: {
    label: "Instytucje w Polsce",
    markets: "Polska",
    brands: [
      { name: "ING Bank Śląski", domain: "ing.pl", icon: "locale-eu/ing" },
      { name: "Bank Pekao", domain: "pekao.com.pl", icon: "locale-eu/pekao" },
      { name: "mBank", domain: "mbank.pl", icon: "locale-eu/mbank" },
    ],
  },
  ru: {
    label: "Примеры банков в России",
    markets: "Россия",
    brands: [
      { name: "СберБанк", domain: "sberbank.ru", icon: "locale-eu/sber" },
      { name: "Газпромбанк", domain: "gazprombank.ru", icon: "locale-eu/gazprombank" },
    ],
  },
  tr: {
    label: "Türkiye’deki kurumlar",
    markets: "Türkiye",
    brands: [
      { name: "Türkiye İş Bankası", domain: "isbank.com.tr", icon: "locale-eu/isbank" },
      { name: "Garanti BBVA", domain: "garantibbva.com.tr", icon: "locale-eu/garanti" },
      { name: "Akbank", domain: "akbank.com", icon: "locale-eu/akbank" },
    ],
  },
} as const;

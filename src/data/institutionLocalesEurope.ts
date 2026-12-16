/** Illustrative local names, not a ranking or a statement of availability. */
export const institutionLocalesEurope = {
  fr: {
    label: "Institutions francophones",
    markets: "France et Canada (Québec)",
    brands: [
      { name: "BNP Paribas (France)", domain: "bnpparibas.com", icon: "locale-eu/bnp" },
      { name: "Société Générale (France)", domain: "societegenerale.com", icon: "locale-eu/societe-generale" },
      { name: "Desjardins (Canada)", domain: "desjardins.com", icon: "locale-eu/desjardins" },
      { name: "Crédit Agricole (France)", domain: "credit-agricole.fr", icon: "locale-eu/credit-agricole" },
      { name: "Banque Nationale (Québec)", domain: "bnc.ca", icon: "locale-eu/banque-nationale" },
    ],
  },
  it: {
    label: "Istituzioni in Italia",
    markets: "Italia",
    brands: [
      { name: "Intesa Sanpaolo", domain: "intesasanpaolo.com", icon: "locale-eu/intesa" },
      { name: "UniCredit", domain: "unicredit.it", icon: "locale-eu/unicredit" },
      { name: "FinecoBank", domain: "finecobank.com", icon: "locale-eu/fineco" },
      { name: "Banco BPM", domain: "bancobpm.it", icon: "locale-eu/banco-bpm" },
      { name: "Banca Mediolanum", domain: "bancamediolanum.it", icon: "locale-eu/mediolanum" },
    ],
  },
  de: {
    label: "Institute in Deutschland",
    markets: "Deutschland",
    brands: [
      { name: "Deutsche Bank", domain: "db.com", icon: "locale-eu/deutsche-bank" },
      { name: "Commerzbank", domain: "commerzbank.de", icon: "locale-eu/commerzbank" },
      { name: "ING Deutschland", domain: "ing.de", icon: "locale-eu/ing-de" },
      { name: "Deutsche Kreditbank (DKB)", domain: "dkb.de", icon: "locale-eu/dkb" },
      { name: "Sparkassen-Finanzgruppe", domain: "sparkasse.de", icon: "locale-eu/sparkasse" },
    ],
  },
  pl: {
    label: "Instytucje w Polsce",
    markets: "Polska",
    brands: [
      { name: "ING Bank Śląski", domain: "ing.pl", icon: "locale-eu/ing" },
      { name: "Bank Pekao", domain: "pekao.com.pl", icon: "locale-eu/pekao" },
      { name: "mBank", domain: "mbank.pl", icon: "locale-eu/mbank" },
      { name: "PKO Bank Polski", domain: "pkobp.pl", icon: "locale-eu/pko" },
      { name: "Alior Bank", domain: "aliorbank.pl", icon: "locale-eu/alior" },
    ],
  },
  ru: {
    label: "Примеры банков в России",
    markets: "Россия",
    brands: [
      { name: "СберБанк", domain: "sberbank.ru", icon: "locale-eu/sber" },
      { name: "Газпромбанк", domain: "gazprombank.ru", icon: "locale-eu/gazprombank" },
      { name: "Банк ВТБ", domain: "vtb.ru", icon: "locale-eu/vtb" },
      { name: "Альфа-Банк", domain: "alfabank.ru", icon: "locale-eu/alfa" },
      { name: "Т-Банк", domain: "tbank.ru", icon: "locale-eu/t-bank" },
    ],
  },
  tr: {
    label: "Türkiye’deki kurumlar",
    markets: "Türkiye",
    brands: [
      { name: "Türkiye İş Bankası", domain: "isbank.com.tr", icon: "locale-eu/isbank" },
      { name: "Garanti BBVA", domain: "garantibbva.com.tr", icon: "locale-eu/garanti" },
      { name: "Akbank", domain: "akbank.com", icon: "locale-eu/akbank" },
      { name: "Yapı Kredi", domain: "yapikredi.com.tr", icon: "locale-eu/yapi-kredi" },
      { name: "Ziraat Bankası", domain: "ziraatbank.com.tr", icon: "locale-eu/ziraat" },
    ],
  },
} as const;

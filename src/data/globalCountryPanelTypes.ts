export const globalPanelIndicators = {
  gdp: "NY.GDP.MKTP.CD",
  gdpLocal: "NY.GDP.MKTP.CN",
  gdpGrowth: "NY.GDP.MKTP.KD.ZG",
  population: "SP.POP.TOTL",
  inflation: "FP.CPI.TOTL.ZG",
  unemployment: "SL.UEM.TOTL.ZS",
  taxShare: "GC.TAX.TOTL.GD.ZS",
  interestLocal: "GC.XPN.INTP.CN",
  centralDebt: "GC.DOD.TOTL.GD.ZS",
} as const;

export const globalPanelContextIndicators = {
  life: "SP.DYN.LE00.IN",
  lifeFemale: "SP.DYN.LE00.FE.IN",
  lifeMale: "SP.DYN.LE00.MA.IN",
  sanitation: "SH.STA.BASS.ZS",
  healthShare: "SH.XPD.GHED.GD.ZS",
  exportsShare: "NE.EXP.GNFS.ZS",
  importsShare: "NE.IMP.GNFS.ZS",
  gdpPerCapita: "NY.GDP.PCAP.CD",
} as const;
export type GlobalPanelContextMetric = keyof typeof globalPanelContextIndicators;

export type GlobalPanelMetric = keyof typeof globalPanelIndicators;
export type GlobalPanelObservation = { year: number; value: number };
export type GlobalPanelCountry = {
  code: string;
  iso2: string;
  name: string;
  region: string;
  capital: string | null;
  currency: string | null;
  metrics: Partial<Record<GlobalPanelMetric, GlobalPanelObservation>>;
  context?: Partial<Record<GlobalPanelContextMetric, GlobalPanelObservation>>;
  exchangeRate?: { unitsPerEuro: number; referenceDate: string };
};

export type GlobalPanelSnapshot = {
  status: "current" | "delayed" | "unavailable";
  checkedAt: string | null;
  partial?: boolean;
  countries: GlobalPanelCountry[];
};

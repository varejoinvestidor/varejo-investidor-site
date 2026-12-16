import type { FlatDict } from "../applyFlat";
import { arPack } from "./ar";
import { bnPack } from "./bn";
import { dePack } from "./de";
import { europePacks } from "./europe";
import { faPack } from "./fa";
import { hePack } from "./he";
import { hiPack } from "./hi";
import { idPack } from "./id";
import { itPack } from "./it";
import { jaPack } from "./ja";
import { koPack } from "./ko";
import { plPack } from "./pl";
import { ruPack } from "./ru";
import { thPack } from "./th";
import { tlPack } from "./tl";
import { trPack } from "./tr";
import { urPack } from "./ur";
import { viPack } from "./vi";
import { zhPack } from "./zh";

const packs: Record<string, FlatDict> = {
  ...europePacks,
  de: dePack,
  it: itPack,
  pl: plPack,
  ru: ruPack,
  tr: trPack,
  id: idPack,
  vi: viPack,
  th: thPack,
  tl: tlPack,
  zh: zhPack,
  ja: jaPack,
  ko: koPack,
  ar: arPack,
  fa: faPack,
  he: hePack,
  hi: hiPack,
  ur: urPack,
  bn: bnPack,
};

export function localePack(locale: string): FlatDict | undefined {
  return packs[locale];
}

export const translatedPartnerLocales = Object.keys(packs);

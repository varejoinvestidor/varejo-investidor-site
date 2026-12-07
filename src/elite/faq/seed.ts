import "server-only";
import portuguese from "./pt.json";
import { isEliteFaqCategory, type EliteFaqItem } from "./catalog";

export const eliteFaqPt: readonly EliteFaqItem[] = portuguese.map((item) => {
  if (!isEliteFaqCategory(item.category)) throw new Error("Categoria inválida no FAQ Elite.");
  return {...item, category: item.category};
});

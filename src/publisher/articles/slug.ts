const DASHES = /[\u0300-\u036f]/g;

export function slugifyTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/\p{Script=Latin}[\u0300-\u036f]+/gu, (latin) => latin.replace(DASHES, ""))
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function emptyTipTapDocument() {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

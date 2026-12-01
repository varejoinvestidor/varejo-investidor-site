import { partnersCopy } from "../src/partners/copy.ts";
import { commercialCopyFor } from "../src/partners/commercial.ts";
import { journeyCopyFor } from "../src/partners/journey.ts";

function leaves(value, path, out) {
  if (typeof value === "string") {
    out.push(path);
    return;
  }
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item === "string")) {
      out.push(path + "[]");
      return;
    }
    value.forEach((item, i) => leaves(item, path + "." + i, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "href") continue;
      leaves(child, path ? path + "." + key : key, out);
    }
  }
}

const out = [];
leaves(partnersCopy.en, "", out);
leaves(commercialCopyFor("en"), "commercial", out);
leaves(journeyCopyFor("en"), "journey", out);
console.log(out.join("\n"));
console.error("count", out.length);

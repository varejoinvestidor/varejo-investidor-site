export type FlatDict = Record<string, string | string[]>;

function arrayValue(dict: FlatDict, path: string): string[] | undefined {
  const direct = dict[path];
  const bracket = dict[`${path}[]`];
  if (Array.isArray(direct)) return direct;
  if (Array.isArray(bracket)) return bracket;
  return undefined;
}
export function applyFlat<T>(template: T, dict: FlatDict, prefix = ""): T {
  const walk = (value: unknown, path: string): unknown => {
    if (typeof value === "string") {
      const next = dict[path];
      if (typeof next !== "string") return value;
      return next === "=" ? value : next;
    }
    if (Array.isArray(value)) {
      if (value.length === 0 || value.every((item) => typeof item === "string")) {
        const next = arrayValue(dict, path);
        if (!Array.isArray(next) || next.length !== value.length) return value;
        return next;
      }
      return value.map((item, index) => walk(item, `${path}.${index}`));
    }
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        if (key === "href") {
          out[key] = child;
          continue;
        }
        out[key] = walk(child, path ? `${path}.${key}` : key);
      }
      return out;
    }
    return value;
  };
  return walk(template, prefix) as T;
}

export function missingFlatKeys(template: unknown, dict: FlatDict, prefix = ""): string[] {
  const missing: string[] = [];
  const walk = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if (typeof dict[path] !== "string") missing.push(path);
      return;
    }
    if (Array.isArray(value)) {
      if (value.length === 0 || value.every((item) => typeof item === "string")) {
        const next = arrayValue(dict, path);
        if (!next || next.length !== value.length) missing.push(path);
        return;
      }
      value.forEach((item, index) => walk(item, `${path}.${index}`));
      return;
    }
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        if (key === "href") continue;
        walk(child, path ? `${path}.${key}` : key);
      }
    }
  };
  walk(template, prefix);
  return missing;
}

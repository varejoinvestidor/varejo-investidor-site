type CatalogPage<T> = { rows: T[]; total?: number | null };

/**
 * Collect a complete snapshot using the first response's exact database count when present.
 * With no count, continue until an empty page. The provider may return fewer than requested.
 * Duplicate/non-progressing rows and contradictory counts invalidate the refresh, never its previous cache.
 */
export async function collectCatalogPages<T>(
  read: (from: number, size: number) => Promise<CatalogPage<T>>,
  key: (row: T) => string,
  size = 200,
): Promise<T[]> {
  const all: T[] = [];
  const seen = new Set<string>();
  let total: number | null = null;
  for (let from = 0; ; ) {
    const { rows, total: count } = await read(from, size);
    if (!Array.isArray(rows) || rows.length > size) throw new Error("Invalid catalog page");
    if (count !== undefined && count !== null) {
      if (!Number.isSafeInteger(count) || count < 0 || (total !== null && total !== count)) throw new Error("Invalid catalog count");
      total = count;
    }
    if (!rows.length) {
      if (total !== null && all.length !== total) throw new Error("Incomplete catalog page");
      return all;
    }
    for (const row of rows) {
      const id = key(row);
      if (!id || seen.has(id)) throw new Error("Catalog changed or pagination repeated");
      seen.add(id);
      all.push(row);
    }
    if (total !== null && all.length >= total) {
      if (all.length !== total) throw new Error("Catalog exceeded its verified count");
      return all;
    }
    from += rows.length;
  }
}

export const GSC_PAGE_SIZE = 25000;

export async function paginateGsc(request) {
  const rows = [];
  const seen = new Set();
  let responseAggregationType;
  let pages = 0;
  let duplicateRows = 0;
  for (let startRow = 0; ; startRow += GSC_PAGE_SIZE) {
    const result = await request(startRow, GSC_PAGE_SIZE);
    responseAggregationType = result.responseAggregationType;
    const batch = result.rows ?? [];
    pages++;
    let added = 0;
    for (const row of batch) {
      const key = JSON.stringify(row.keys ?? []);
      if (seen.has(key)) {
        duplicateRows++;
        continue;
      }
      seen.add(key);
      rows.push(row);
      added++;
    }
    if (batch.length < GSC_PAGE_SIZE || added === 0) break;
  }
  return { rows, responseAggregationType, paginated: pages > 1, duplicateRows,
    possibleTruncation: rows.length >= 50000 || duplicateRows > 0 };
}

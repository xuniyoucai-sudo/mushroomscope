import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export function aggregateGscRows(rows, keyFor) {
  const totals = new Map();
  for (const row of rows) {
    const key = keyFor(row);
    const total = totals.get(key) ?? { key, clicks: 0, impressions: 0, weightedPosition: 0 };
    total.clicks += row.clicks;
    total.impressions += row.impressions;
    total.weightedPosition += row.impressions * row.position;
    totals.set(key, total);
  }
  return [...totals.values()].map(({ weightedPosition, ...row }) => ({
    ...row,
    ctr: row.impressions ? row.clicks / row.impressions : null,
    position: row.impressions ? weightedPosition / row.impressions : null,
  }));
}

export async function reconcileGscArchive(directory, dates, collect) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const results = [];
  for (const date of dates) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Invalid archive date");
    const destination = join(directory, `${date}.json`);
    try {
      const saved = JSON.parse(await readFile(destination, "utf8"));
      if (saved.period?.startDate === date && saved.period?.endDate === date && saved.site?.rows?.length) {
        results.push({ date, status: "existing", rows: saved.site.rows });
        continue;
      }
    } catch (error) {
      if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) {
        results.push({ date, status: "archive-read-failed" });
        continue;
      }
    }
    try {
      const daily = await collect({ startDate: date, endDate: date });
      if (!daily.site?.rows?.length) {
        results.push({ date, status: "unavailable-or-no-traffic" });
        continue;
      }
      const temporary = `${destination}.${randomUUID()}.tmp`;
      await writeFile(temporary, JSON.stringify(daily), { mode: 0o600, flag: "wx" });
      await rename(temporary, destination);
      results.push({ date, status: "saved", rows: daily.site.rows });
    } catch (error) {
      results.push({ date, status: "failed", reason: error.category ?? "collection-or-storage" });
    }
  }
  const complete = results.every(({ rows }) => rows?.length);
  const site = complete ? aggregateGscRows(results.flatMap(({ rows }) => rows), () => "site") : [];
  return { complete, site, days: results.map(({ rows, ...day }) => day) };
}

export function gscErrorCategory(status, reason) {
  if (status === 429 || /quota|ratelimit/i.test(reason)) return "quota-or-rate-limit";
  if (status === 401 || status === 403) return "authentication-or-permission";
  if (status >= 500) return "upstream";
  return "invalid-request-or-other";
}

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export function mapGscUrl(originalUrl, canonicalUrls, origin) {
  const withoutFragment = originalUrl.split("#", 1)[0];
  if (canonicalUrls.has(withoutFragment)) {
    return { originalUrl, canonical: withoutFragment, method: "production-sitemap" };
  }
  const url = new URL(originalUrl);
  const reason = url.origin !== origin ? null
    : url.pathname === "/search/" ? "internal-search"
    : url.pathname === "/llms.txt" ? "text-resource"
    : /^\/_astro\/.*\.(webp|avif|png|jpe?g|svg)$/i.test(url.pathname) ? "image-resource"
    : null;
  return {
    originalUrl,
    canonical: null,
    method: reason ? "non-article" : "unresolved",
    reason: reason ?? (canonicalUrls.size ? "not-in-production-sitemap" : "sitemap-unavailable"),
  };
}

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

export function classifyGscDate(date, freshness, hasTraffic) {
  if (freshness.firstIncompleteDate && date >= freshness.firstIncompleteDate) return "delayed";
  if (hasTraffic) return "final";
  if (freshness.latestFinalWithTraffic && date < freshness.latestFinalWithTraffic) return "zero-traffic";
  return "missing";
}

export async function reconcileGscArchive(directory, dates, collect, freshness = {}) {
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
      const status = classifyGscDate(date, freshness, daily.site?.rows?.length);
      if (status === "delayed" || status === "missing") {
        results.push({ date, status });
        continue;
      }
      if (status === "zero-traffic") daily.site.rows = [{ clicks: 0, impressions: 0, position: 0 }];
      const temporary = `${destination}.${randomUUID()}.tmp`;
      await writeFile(temporary, JSON.stringify(daily), { mode: 0o600, flag: "wx" });
      await rename(temporary, destination);
      results.push({ date, status: status === "zero-traffic" ? status : "saved", rows: daily.site.rows });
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

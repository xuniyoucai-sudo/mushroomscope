#!/usr/bin/env node

import { createSign } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { paginateGsc } from "./gsc-pagination.mjs";
import { aggregateGscRows, gscErrorCategory, mapGscUrl, reconcileGscArchive } from "./gsc-integrity.mjs";

const keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_FILE
  || "/Users/asuka/.config/suangeshui/google-service-account.json";
const gscProperty = process.env.GSC_SITE_URL || "sc-domain:mushroomscope.com";
const ga4Property = process.env.GA4_PROPERTY_ID || "548108803";
const bingSite = process.env.BING_SITE_URL || "https://mushroomscope.com/";

const base64url = (value) => Buffer.from(value).toString("base64url");

async function getAccessToken(credentials) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(JSON.stringify({
    iss: credentials.client_email,
    scope: [
      "https://www.googleapis.com/auth/webmasters.readonly",
      "https://www.googleapis.com/auth/analytics.readonly",
    ].join(" "),
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = `${header}.${claim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const assertion = `${unsigned}.${signer.sign(credentials.private_key, "base64url")}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) throw new Error(`Google OAuth failed: HTTP ${response.status}`);
  return (await response.json()).access_token;
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message || body?.Message || `HTTP ${response.status}`;
    const error = new Error(message);
    error.category = gscErrorCategory(response.status, JSON.stringify(body?.error ?? {}));
    throw error;
  }
  return body;
}

const date = (value) => value.toISOString().slice(0, 10);
const range = (endOffset, length = 28) => {
  const endDate = new Date();
  endDate.setUTCDate(endDate.getUTCDate() - endOffset);
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - (length - 1));
  return { startDate: date(startDate), endDate: date(endDate) };
};

async function getGsc(headers) {
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscProperty)}/searchAnalytics/query`;
  const canonicalUrls = new Set();
  let canonicalStatus = "unavailable";
  try {
    const response = await fetch("https://mushroomscope.com/sitemap.xml", { signal: AbortSignal.timeout(15000) });
    if (response.ok) {
      for (const match of (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)) {
        canonicalUrls.add(match[1].replaceAll("&amp;", "&"));
      }
      if (canonicalUrls.size) canonicalStatus = "production-sitemap";
    }
  } catch {
    // The analytics reports remain valid if the canonical lookup is unavailable.
  }
  const reports = {
    site: [],
    page: ["page"],
    query: ["query"],
    queryPage: ["query", "page"],
    device: ["device"],
    country: ["country"],
    opportunity: ["query", "page", "country", "device"],
  };
  const query = (period, dimensions, type) =>
    paginateGsc((startRow, rowLimit) => fetchJson(endpoint, {
        method: "POST",
        headers: { ...headers, "content-type": "application/json" },
        body: JSON.stringify({
          ...period, dimensions, type, rowLimit, startRow,
          aggregationType: dimensions.includes("page") || type === "discover" || type === "googleNews" ? "byPage" : "byProperty",
          dataState: "final",
        }),
    }));
  const dateProbe = (dataState) => fetchJson(endpoint, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ ...range(0, 14), dimensions: ["date"], type: "web", dataState, aggregationType: "byProperty" }),
  });
  let freshness;
  try {
    const [final, all] = await Promise.all([dateProbe("final"), dateProbe("all")]);
    freshness = {
      latestFinalWithTraffic: (final.rows ?? []).map(({ keys }) => keys[0]).sort().at(-1) ?? null,
      firstIncompleteDate: all.metadata?.first_incomplete_date ?? null,
    };
  } catch (error) {
    freshness = { error: error.category ?? "request-failed" };
  }
  const collect = async (period) => {
    const results = Object.fromEntries(await Promise.all(
      Object.entries(reports).map(async ([name, dimensions]) =>
        [name, await query(period, dimensions, "web")]),
    ));
    const searchTypes = ["image", "video", "news", "discover", "googleNews"];
    const bySearchType = Object.fromEntries(await Promise.all(searchTypes.map(async (type) => {
      try {
        const [site, page] = await Promise.all([query(period, [], type), query(period, ["page"], type)]);
        return [type, { status: "connected", site, page }];
      } catch {
        return [type, { status: "unavailable" }];
      }
    })));
    const reportedUrls = new Set([
      ...results.page.rows.map((row) => row.keys[0]),
      ...results.queryPage.rows.map((row) => row.keys[1]),
    ]);
    const canonicalMapping = [...reportedUrls].map((url) => mapGscUrl(url, canonicalUrls, "https://mushroomscope.com"));
    const mapped = new Map(canonicalMapping.map(({ originalUrl, canonical }) => [originalUrl, canonical]));
    const canonicalPages = aggregateGscRows(results.page.rows, ({ keys }) => mapped.get(keys[0]) ?? keys[0]);
    return {
      period, ...results, bySearchType, image: bySearchType.image.page, rows: results.queryPage.rows,
      canonicalMapping,
      canonicalPages,
      integrity: {
        emptySite: results.site.rows.length === 0,
        paginatedReports: Object.keys(results).filter((key) => results[key].paginated),
        possibleTruncation: Object.keys(results).filter((key) => results[key].possibleTruncation),
        queryCoverageIsPartial: true,
        canonicalStatus,
        unresolvedUrls: canonicalMapping.filter(({ method }) => method === "unresolved").length,
        nonArticleUrls: canonicalMapping.filter(({ method }) => method === "non-article").length,
      },
    };
  };
  let dailyArchive;
  if (process.env.SEO_DAILY_ARCHIVE_DIR) {
    const directory = join(process.env.SEO_DAILY_ARCHIVE_DIR, encodeURIComponent(gscProperty));
    const dates = Array.from({ length: 7 }, (_, index) => range(9 - index, 1).endDate);
    dailyArchive = await reconcileGscArchive(directory, dates, collect, freshness);
  }
  const days = Number(process.env.SEO_WINDOW_DAYS || 28);
  if (![7, 28, 90].includes(days)) throw new Error("SEO_WINDOW_DAYS must be 7, 28, or 90");
  const recentPeriod = range(3, days);
  const previousPeriod = range(3 + days, days);
  const [recent, previous] = await Promise.all([
    collect(recentPeriod),
    collect(previousPeriod),
  ]);
  const priorRows = new Map(previous.opportunity.rows.map((row) => [JSON.stringify(row.keys), row]));
  const opportunities = recent.opportunity.rows.flatMap((row) => {
    const [query, url, country, device] = row.keys;
    const before = priorRows.get(JSON.stringify(row.keys));
    const flags = [];
    if (row.impressions >= 30 && row.clicks === 0) flags.push("zero-click");
    if (row.impressions >= 30 && row.position <= 10 && row.ctr < 0.02) flags.push("low-ctr");
    if (row.impressions >= 20 && row.position >= 4 && row.position <= 20) flags.push(row.position <= 10 ? "rank-4-10" : "rank-11-20");
    if (before?.impressions >= 20 && row.impressions >= 20 &&
        row.position >= before.position + 3 && row.clicks < before.clicks) flags.push("decline");
    if (!flags.length) return [];
    return [{
      url, query, country, device, impressions: row.impressions, clicks: row.clicks,
      ctr: row.ctr, position: row.position, previous: before ?? null, flags,
      suggestion: "Review the search result and match the existing page to this query before editing.",
      risk: "low for investigation; editorial changes require review",
    }];
  }).sort((a, b) => b.impressions - a.impressions);
  return {
    status: "connected",
    property: gscProperty,
    recent,
    previous,
    opportunities,
    dailyArchive,
    freshness,
  };
}

async function getGa4(headers) {
  const query = async (period) => fetchJson(
    `https://analyticsdata.googleapis.com/v1beta/properties/${ga4Property}:runReport`,
    {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({
        dateRanges: [{ startDate: period.startDate, endDate: period.endDate }],
        dimensions: [{ name: "pagePath" }],
        metrics: [
          { name: "sessions" },
          { name: "activeUsers" },
          { name: "screenPageViews" },
        ],
        limit: 250,
      }),
    },
  );
  const recentPeriod = range(1);
  const previousPeriod = range(29);
  const [recent, previous] = await Promise.all([
    query(recentPeriod),
    query(previousPeriod),
  ]);
  return {
    status: "connected",
    propertyId: ga4Property,
    recent: {
      period: recentPeriod,
      rowCount: Number(recent.rowCount || 0),
      rows: recent.rows || [],
    },
    previous: {
      period: previousPeriod,
      rowCount: Number(previous.rowCount || 0),
      rows: previous.rows || [],
    },
  };
}

function getBingKey() {
  if (process.env.BING_WEBMASTER_API_KEY) return process.env.BING_WEBMASTER_API_KEY;
  return execFileSync("security", [
    "find-generic-password",
    "-w",
    "-a",
    "mushroomscope-automation",
    "-s",
    "mushroomscope-bing-webmaster-api",
  ], { encoding: "utf8" }).trim();
}

async function getBing() {
  try {
    const key = getBingKey();
    const request = (method, params = {}) => {
      const url = new URL(`https://ssl.bing.com/webmaster/api.svc/json/${method}`);
      for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
      url.searchParams.set("apikey", key);
      return fetchJson(url);
    };
    const response = await request("GetUserSites");
    const sites = response.d || [];
    const verified = sites.some((site) => site.Url === bingSite && site.IsVerified);
    if (!verified) return { status: "site-unavailable", site: bingSite };

    const [crawl, issues, pages, queries, feeds] = await Promise.all([
      request("GetCrawlStats", { siteUrl: bingSite }),
      request("GetCrawlIssues", { siteUrl: bingSite }),
      request("GetPageStats", { siteUrl: bingSite }),
      request("GetQueryStats", { siteUrl: bingSite }),
      request("GetFeeds", { siteUrl: bingSite }),
    ]);
    const rowsOf = (result) => result.d || [];
    const bingDate = (value) => {
      const milliseconds = Number(String(value || "").match(/\d+/)?.[0]);
      return Number.isFinite(milliseconds) ? new Date(milliseconds).toISOString().slice(0, 10) : null;
    };
    const summarizeTraffic = (rows) => ({
      rows: rows.length,
      impressions: rows.reduce((total, row) => total + Number(row.Impressions || 0), 0),
      clicks: rows.reduce((total, row) => total + Number(row.Clicks || 0), 0),
      firstDate: bingDate(rows.at(0)?.Date),
      lastDate: bingDate(rows.at(-1)?.Date),
    });
    const crawlRows = rowsOf(crawl);
    const latestCrawl = crawlRows.at(-1);
    const issueRows = rowsOf(issues);
    return {
      status: "connected",
      site: bingSite,
      apiNotice: "Legacy Bing Webmaster JSON endpoint; migrate when the replacement REST API is available for this account.",
      crawl: {
        rows: crawlRows.length,
        latest: latestCrawl ? {
          date: bingDate(latestCrawl.Date),
          crawledPages: Number(latestCrawl.CrawledPages || 0),
          inIndex: Number(latestCrawl.InIndex || 0),
          inLinks: Number(latestCrawl.InLinks || 0),
          crawlErrors: Number(latestCrawl.CrawlErrors || 0),
          blockedByRobotsTxt: Number(latestCrawl.BlockedByRobotsTxt || 0),
          code2xx: Number(latestCrawl.Code2xx || 0),
          code4xx: Number(latestCrawl.Code4xx || 0),
          code5xx: Number(latestCrawl.Code5xx || 0),
          containsMalware: Number(latestCrawl.ContainsMalware || 0),
        } : null,
      },
      crawlIssues: {
        count: issueRows.length,
        byHttpCode: issueRows.reduce((counts, row) => {
          const code = String(row.HttpCode || "unknown");
          counts[code] = (counts[code] || 0) + 1;
          return counts;
        }, {}),
      },
      traffic: {
        pages: summarizeTraffic(rowsOf(pages)),
        queries: summarizeTraffic(rowsOf(queries)),
      },
      feeds: rowsOf(feeds).map((feed) => ({
        url: feed.Url,
        type: feed.Type,
        status: feed.Status,
        urlCount: Number(feed.UrlCount || 0),
        submitted: bingDate(feed.Submitted),
        lastCrawled: bingDate(feed.LastCrawled),
      })),
    };
  } catch (error) {
    return { status: "unavailable", site: bingSite, error: error.message };
  }
}

const credentials = JSON.parse(await readFile(keyFile, "utf8"));
const token = await getAccessToken(credentials);
const headers = { authorization: `Bearer ${token}` };
const [gsc, ga4, bing] = await Promise.all([
  getGsc(headers),
  getGa4(headers),
  getBing(),
]);

console.log(JSON.stringify({ generatedAt: new Date().toISOString(), gsc, ga4, bing }, null, 2));

import assert from "node:assert/strict";
import { mkdtemp, rename } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { aggregateGscRows, gscErrorCategory, reconcileGscArchive } from "./gsc-integrity.mjs";

test("backfills a missing day and leaves the other six intact", async () => {
  const directory = await mkdtemp(join(tmpdir(), "gsc-integrity-"));
  const dates = Array.from({ length: 7 }, (_, i) => `2026-12-0${i + 1}`);
  const calls = [];
  const collect = async (period) => {
    calls.push(period.startDate);
    return { period, site: { rows: [{ clicks: 2, impressions: 100, position: 6 }] } };
  };
  const initial = await reconcileGscArchive(directory, dates, collect);
  assert.equal(initial.complete, true);
  assert.deepEqual(calls, dates);
  await rename(join(directory, "2026-12-04.json"), join(directory, "removed-for-test.json"));
  calls.length = 0;
  const replay = await reconcileGscArchive(directory, dates, collect);
  assert.deepEqual(calls, ["2026-12-04"]);
  assert.deepEqual(replay.site, initial.site);
});

test("an API failure does not prevent collection of a later day", async () => {
  const directory = await mkdtemp(join(tmpdir(), "gsc-integrity-"));
  const result = await reconcileGscArchive(directory, ["2026-12-01", "2026-12-02"], async (period) => {
    if (period.startDate.endsWith("01")) throw Object.assign(new Error(), { category: "upstream" });
    return { period, site: { rows: [{ clicks: 1, impressions: 10, position: 2 }] } };
  });
  assert.equal(result.complete, false);
  assert.deepEqual(result.days.map(({ status }) => status), ["failed", "saved"]);
  assert.deepEqual(result.site, []);
});

test("canonical aggregation recomputes CTR and impression-weighted position", () => {
  const [row] = aggregateGscRows([
    { clicks: 2, impressions: 10, position: 1 },
    { clicks: 3, impressions: 90, position: 11 },
  ], () => "/canonical/");
  assert.deepEqual(row, { key: "/canonical/", clicks: 5, impressions: 100, ctr: 0.05, position: 10 });
});

test("classifies quota, access and upstream failures", () => {
  assert.equal(gscErrorCategory(403, "quotaExceeded"), "quota-or-rate-limit");
  assert.equal(gscErrorCategory(429, ""), "quota-or-rate-limit");
  assert.equal(gscErrorCategory(403, "forbidden"), "authentication-or-permission");
  assert.equal(gscErrorCategory(503, ""), "upstream");
});

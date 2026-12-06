import assert from "node:assert/strict";
import test from "node:test";
import { paginateGsc } from "./gsc-pagination.mjs";

for (const size of [0, 24999, 25000, 25001, 50000]) {
  test(`paginates ${size} rows without losing a boundary row`, async () => {
    const calls = [];
    const result = await paginateGsc(async (offset, limit) => {
      calls.push(offset);
      const length = Math.max(0, Math.min(limit, size - offset));
      return { rows: Array.from({ length }, (_, index) => ({ keys: [String(offset + index)] })) };
    });
    assert.equal(result.rows.length, size);
    assert.equal(calls.length, Math.floor(size / 25000) + 1);
    assert.equal(result.possibleTruncation, size >= 50000);
  });
}

test("flags and stops on an API that repeats a full page", async () => {
  const rows = Array.from({ length: 25000 }, (_, index) => ({ keys: [String(index)] }));
  const result = await paginateGsc(async () => ({ rows }));
  assert.equal(result.rows.length, 25000);
  assert.equal(result.duplicateRows, 25000);
  assert.equal(result.possibleTruncation, true);
});

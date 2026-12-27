import { test } from "node:test";
import assert from "node:assert/strict";
import { minimize } from "../../cli/shrink.mjs";

test("reduction preserves the direction of the tag mismatch and ignores equal clones", () => {
  const first = { args: [120], expected: { err: 1 }, actual: { ok: 1 } };
  const { best } = minimize(first, null, 900, (rows) => ({
    expected: rows.map(([n]) => (n >= 20 ? { err: 1 } : { ok: 1 })),
    actual: rows.map(([n]) => (n > 5 && n < 20 ? { err: 1 } : { ok: 1 })),
  }));
  assert.deepEqual(best.args, [20]);
  const absent = { args: [20], expected: null, actual: 0 };
  const reduced = minimize(absent, null, 300, (rows) => ({
    expected: rows.map(([n]) => (n >= 7 ? null : 1)),
    actual: rows.map(() => 0),
  }));
  assert.deepEqual(reduced.best.args, [7]);
});

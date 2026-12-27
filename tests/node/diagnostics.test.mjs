import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "../../cli/main.mjs";

test("mutation summaries expose uncertainty and truncation", () => {
  const variants = render({
    mode: "mutation",
    status: "OK",
    detected: 1,
    conclusive: 2,
    counts: { recorded: 1, additional: 0, survived: 1, inconclusive: 2 },
    truncated: true,
    trials: [],
  });
  assert.match(variants, /2 inconclusive/);
  assert.match(variants, /limit/);
});

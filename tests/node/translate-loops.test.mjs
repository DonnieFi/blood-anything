import { test } from "node:test";
import assert from "node:assert/strict";
import { project } from "./fixture.mjs";
import { convert } from "../../cli/convert.mjs";
import { inspectFile } from "../../cli/plan.mjs";

const cases = [
  [
    "py",
    `def f(n: int) -> int:
    total = 0
    for i in range(0, n):
        if i % 2 == 0:
            total += i
    return total
`,
    [[0], [1], [5], [10]],
  ],
  [
    "mjs",
    `export function f(n) {
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += i;
  }
  while (n > 0) {
    acc += 1;
    n -= 2;
  }
  return acc;
}
`,
    [[0], [1], [4], [7]],
  ],
  [
    "rs",
    `pub fn f(n: i32) -> i32 {
  let mut acc = 0;
  for i in 0..=n {
    if i == 5 {
      break;
    }
    acc += i;
  }
  acc
}
`,
    [[0], [3], [5], [9]],
  ],
  [
    "go",
    `package p
func f(n int) int {
  total := 0
  for i := 0; i < n; i++ {
    total += i
  }
  return total
}
`,
    [[0], [1], [4], [8]],
  ],
  [
    "mjs",
    `function double(x) { return x * 2; }
export function f(n) {
  let s = "";
  for (let i = 0; i < n; i++) {
    s += "a";
  }
  if (double(n) > 6) {
    s += "!";
  }
  return s;
}
`,
    [[0], [2], [4]],
  ],
];

for (const [index, [ext, source, inputs]] of cases.entries()) {
  test(`loop and mutable local conversion passes native Blood check (${ext} #${index})`, async (t) => {
    const types =
      ext === "mjs" ? (index === 4 ? "i64->str" : "i64->i64") : undefined;
    const { src, dir, base } = project(t, source, `loop_${index}.${ext}`);
    const plan = await inspectFile(src, "f", types);
    assert.equal(plan.decision, "automatic", plan.reason);
    const { writeFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const casesPath = join(base, "cases.json");
    writeFileSync(casesPath, JSON.stringify(inputs));
    const result = await convert([src, "f", dir], {
      types,
      cases: casesPath,
      seed: 17,
      count: 6,
      "int-range": "0..20",
    });
    assert.equal(result.status, "PASS", JSON.stringify(result));
  });
}

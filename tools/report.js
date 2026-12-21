import { pairs, paths, beginnerPairs } from "../catalog.js";
import { compatible, club } from "../engine.js";
import assert from "node:assert/strict";
import db from "../public/db.json" with { type: "json" };
for (const pool of [...beginnerPairs, ...pairs]) {
  function count(a, start) {
    if (a.length === 5) return 1;
    let n = 0;
    for (let i = start; i < pool.length; i++)
      if (a.every((x) => compatible(x, pool[i])))
        n += count([...a, pool[i]], i + 1);
    return n;
  }
  console.log(pool.length, "pairs, boards", count([], 0));
}
for (const [p, ...steps] of paths) {
  assert(steps.length >= 3);
  assert(
    steps.every(
      (x) => Number(x.slice(0, 4)) >= 1998 && db.clubs.includes(club(x)),
    ),
    p,
  );
  assert(
    steps.every(
      (x, i) =>
        /^\d{4} .+/.test(x) &&
        (!i || +x.slice(0, 4) >= +steps[i - 1].slice(0, 4)),
    ),
    p,
  );
}
console.log(
  "unique missing clubs by career",
  paths.reduce(
    (sum, [, ...steps]) =>
      sum +
      steps.filter((x) => steps.filter((y) => club(y) === club(x)).length === 1)
        .length,
    0,
  ),
);
console.log("distinct link players", new Set(db.links.map((x) => x[0])).size);
console.log("distinct matches", new Set(db.pitch.map((x) => x[1] + x[2])).size);
console.log(
  "distinct rankings by ordered results",
  new Set(db.rank.map((x) => JSON.stringify(x[3]))).size,
);

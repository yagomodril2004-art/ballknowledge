import { pairs, paths, beginnerPairs } from "../catalog.js";
import { bankFor, club, modes } from "../engine.js";
import assert from "node:assert/strict";
import db from "../public/db.json" with { type: "json" };
for (const [level, pools] of [beginnerPairs, pairs].entries())
  for (const [i, pool] of pools.entries())
    console.log(
      modes[6 + i],
      pool.length,
      "pairs, playable boards",
      bankFor(db, 6 + i, level).length,
    );
for (const [p, ...steps] of paths) {
  assert(steps.length >= 3);
  assert(
    steps.every(
      (x) => Number(x.slice(0, 4)) >= 1980 && db.clubs.includes(club(x)),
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
  new Set(bankFor(db, 0).map(({ q }) => JSON.stringify(q[3]))).size,
);

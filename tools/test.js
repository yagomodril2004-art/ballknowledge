import assert from "node:assert/strict";
import db from "../public/db.json" with { type: "json" };
import { generate, check, unique, compatible, modes } from "../engine.js";
import { copy, rules, descriptions, positions } from "../lang.js";
import { index } from "../search.js";
for (const x of [...Object.values(copy), ...rules, ...descriptions])
  assert(x.length === 2 && x.every(Boolean));
for (const x of db.pitch) {
  assert(copy[x[3]]);
  assert(x[4].length === 11 && unique(x[4].map((y) => y[0])));
  for (const [id, p] of x[4]) assert(db.players[id] && positions[p]);
}
for (const [k, v] of Object.entries(db)) console.log(k, Object.keys(v).length);
for (let m = 0; m < 10; m++) {
  const start = Date.now(),
    bank = new Set();
  for (let i = 0; i < 1000; i++) {
    const r = generate(
      db,
      m,
      Math.imul(2654435761, i) >>> 0,
      i % 3,
      i % 2 ? 1 : 3,
    );
    assert(unique(r.answers));
    if (m === 1) {
      assert(r.order.length === 16 && unique(r.order));
      bank.add(
        r.groups
          .map((g) => g.ids.slice().sort())
          .sort()
          .join(),
      );
    } else if (m === 6 || m === 7) {
      for (const a of r.q)
        for (const b of r.q) if (a !== b) assert(compatible(a, b));
      bank.add(
        r.q
          .map((x) => x[0])
          .sort()
          .join(),
      );
    } else
      bank.add(
        JSON.stringify(
          m >= 8 ? r.person : m === 3 ? r.answers.slice().sort() : r.q,
        ),
      );
    if (m === 3)
      assert(
        unique(r.order) && r.order.length === 10 && r.answers.length === 5,
      );
    if (m === 5) assert.equal(r.answers.length, r.n);
    if (m === 9) check(r, r.answers);
    else if (m === 1) for (const x of r.groups) check(r, x.ids);
    else for (const x of r.answers) check(r, m === 6 || m === 7 ? [x, x] : x);
    assert.equal(r.done, 1);
  }
  console.log(modes[m], bank.size, Date.now() - start + "ms");
  const a = generate(db, m, 123);
  const invalid = (i) =>
    m === 1
      ? [
          ...a.groups[0].ids.slice(0, 3),
          a.groups[1 + (i % 3)].ids[Math.floor(i / 3)],
        ]
      : m === 6 || m === 7
        ? [0, i + 1]
        : m === 9
          ? a.answers.map((x) => (x + i + 1) % a.answers.length)
          : "wrong" + i;
  for (let i = 0; i < (a.max || 50); i++) {
    assert(!a.done);
    const input = invalid(i);
    const msg = check(a, input);
    if (m === 1) assert.equal(msg, "one");
    if (!a.done) check(a, input);
    assert.equal(a.errors, i + 1);
  }
  assert.equal(a.done, m === 0 ? 0 : -1);
}
for (const [query, expected] of [
  ["МЮ", "Manchester United"],
  ["куарежма", "Ricardo Quaresma"],
  ["Messi", "Lionel Messi"],
])
  assert(index(db, query === "МЮ")(query).some((x) => x.name === expected));
import "./report.js";

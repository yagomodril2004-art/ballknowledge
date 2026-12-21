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

// The cutoff applies to every source used to build a round, including clues.
import { pairs, beginnerPairs } from "../catalog.js";
for (const row of [...db.pitch, ...db.groups, ...db.clips])
  assert(+row[2].slice(0, 4) >= 1998);
for (const row of db.rank) assert(+row[1].slice(0, 4) >= 1998);
for (const [id, group] of db.links) {
  assert(db.players[id]);
  for (const [pid, reason] of group)
    assert(db.players[pid] && +reason.split(" · ")[1].slice(0, 4) >= 1998);
}
for (const block of [...pairs, ...beginnerPairs])
  for (const row of block) assert(+row[2].match(/\d{4}/)[0] >= 1998);
const find = index(db, false),
  findClub = index(db, true);
for (const [prefix, first] of Object.entries({
  м: "Lionel Messi",
  ме: "Lionel Messi",
  ron: "Cristiano Ronaldo",
  рон: "Cristiano Ronaldo",
  мб: "Kylian Mbappé",
  ney: "Neymar",
  хол: "Erling Haaland",
  сал: "Mohamed Salah",
  лева: "Robert Lewandowski",
}))
  assert.equal(find(prefix)[0].name, first);
for (const [id, name] of Object.entries(db.players))
  assert.equal(find(name)[0].id, id);
for (const name of db.clubs) assert.equal(findClub(name)[0].name, name);
for (let m = 0; m < 10; m++)
  for (let i = 0; i < 250; i++) {
    const seed = Math.imul(i, 2654435761) >>> 0;
    const r = generate(db, m, seed, 0, i % 2 ? 1 : 3);
    assert.deepEqual(r, generate(db, m, seed, 0, r.n));
    assert(!("options" in r));
    if ([1, 3].includes(m)) assert(r.order.every((id) => db.levels[id] <= 1));
    if ([2, 5].includes(m))
      assert(r.answers.every((id) => db.levels[id] === 0));
    if (m === 9)
      assert(
        r.q.length === 5 && unique(r.q.map((x) => x.slice(5).replace("*", ""))),
      );
  }
console.log("1998 cutoff, popularity, search coverage and easy rounds passed");

import { existsSync } from "node:fs";
import { coachRankings, firstCoach, flagCode, question } from "../rankings.js";
import { board } from "../board.js";
for (const q of [...coachRankings, ...db.rank]) {
  assert.equal(q[3].length, 10);
  assert(unique(q[3].map((row) => row[0])));
  for (let i = 0; i < 10; i++) {
    const [id, value, flag] = q[3][i];
    assert(db.players[id]);
    assert(existsSync("public/flags/" + flagCode(flag) + ".svg"));
    if (i > 0) assert(value <= q[3][i - 1][1]);
  }
  for (const en of [0, 1]) {
    const markup = board(
      { m: 0, d: 0, q, found: [], options: ["old"] },
      db,
      (k) => copy[k][en],
      en,
      () => "",
      (x) => x,
    );
    assert(markup.includes(question(q, en)));
    assert.equal(markup.match(/<li /g).length, 10);
    assert.equal(markup.match(/<img /g).length, 10);
    assert(!markup.includes("<strong>") && !markup.includes('class="picks"'));
  }
}
for (let d = 0; d < 3; d++) {
  const round = generate(db, 0, firstCoach, d);
  assert.equal(round.q[4], "Carlo Ancelotti");
  assert.equal(check(round, round.answers[7]), "good");
  assert.deepEqual(round.found, [round.answers[7]]);
  assert.equal(check(round, round.answers[7]), "repeat");
}
console.log("Flags, hidden rows and coach rankings passed");

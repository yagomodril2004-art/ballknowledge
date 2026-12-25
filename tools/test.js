import assert from "node:assert/strict";
import db from "../public/db.json" with { type: "json" };
import {
  generate,
  check,
  unique,
  compatible,
  modeIds,
  modes,
  nextRound,
  bankFor,
  randomSource,
} from "../engine.js";
import { copy, rules, descriptions, positions } from "../lang.js";
import { index } from "../search.js";
for (const x of [
  ...Object.values(copy),
  ...modeIds.map((m) => rules[m]),
  ...modeIds.map((m) => descriptions[m]),
])
  assert(x.length === 2 && x.every(Boolean));
for (const x of db.pitch) {
  assert(copy[x[3]]);
  assert(x[4].length === 11 && unique(x[4].map((y) => y[0])));
  for (const [id, p] of x[4]) assert(db.players[id] && positions[p]);
}
for (const [k, v] of Object.entries(db)) console.log(k, Object.keys(v).length);
for (const m of modeIds) {
  const start = Date.now(),
    sampled = new Set();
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
    } else if (m === 6 || m === 7) {
      for (const a of r.q)
        for (const b of r.q) if (a !== b) assert(compatible(a, b));
    }
    sampled.add(r.key);
    if (m === 3)
      assert(
        unique(r.order) && r.order.length === 10 && r.answers.length === 5,
      );
    if (m === 5) assert.equal(r.answers.length, r.n);
    if (m === 6 || m === 7)
      assert(r.order.filter((x, i) => x === i).length <= 1);
    if (m === 9) check(r, r.answers);
    else if (m === 1) for (const x of r.groups) check(r, x.ids);
    else for (const x of r.answers) check(r, m === 6 || m === 7 ? [x, x] : x);
    assert.equal(r.done, 1);
  }
  console.log(
    modes[m],
    sampled.size,
    "different among 1000 seeds",
    Date.now() - start + "ms",
  );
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
  ["зиркзе", "Joshua Zirkzee"],
  ["дембеле", "Ousmane Dembélé"],
  ["каннаваро", "Fabio Cannavaro"],
  ["ривалдо", "Rivaldo"],
  ["дуэ", "Désiré Doué"],
  ["Messi", "Lionel Messi"],
])
  assert(index(db, query === "МЮ")(query).some((x) => x.name === expected));
import "./report.js";

// The cutoff applies to every source used to build a round, including clues.
import { pairs } from "../catalog.js";
for (const row of [...db.pitch, ...db.fixtures])
  assert(+row[2].slice(0, 4) >= 1998);
for (const row of db.rank) assert(+row[1].slice(0, 4) >= 1998);
for (const [id, group] of db.links) {
  assert(db.players[id]);
  for (const [pid, team, date] of group)
    assert(db.players[pid] && +date.slice(0, 4) >= 1998);
}
for (const block of pairs)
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
for (const m of modeIds)
  for (let i = 0; i < 250; i++) {
    const seed = Math.imul(i, 2654435761) >>> 0;
    const r = generate(db, m, seed, 0, i % 2 ? 1 : 3);
    assert.deepEqual(r, generate(db, m, seed, 0, r.n));
    assert(!("options" in r));
    if (m === 1)
      assert([2, 3].includes(r.order.filter((id) => !db.levels[id]).length));
    if ([2, 5].includes(m)) assert(r.answers.every((id) => db.levels[id] <= 1));
    if (m === 9) assert(r.q.length === 5);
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
    if (q[4] && i > 0) assert(value <= q[3][i - 1][1]);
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
    assert(markup.replace(/<[^>]*>/g, "").includes(question(q, en)));
    assert.equal(markup.match(/<li /g).length, 10);
    assert.equal(markup.match(/<img width="28"/g).length, 10);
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

assert.deepEqual(modeIds, [0, 1, 2, 3, 5, 6, 7, 8, 9]);
assert.throws(() => generate(db, 4, 0));
assert(!("clips" in db));
const top = bankFor(db, 0);
assert.equal(
  new Set(top.map((x) => x.people.slice().sort().join("|"))).size,
  top.length,
);
assert.equal(nextRound(db, {}, 0, 0, 1).q[0], "double");
assert(top.some((x) => x.q[1] === "2025/26"));
for (const q of db.rank.filter((x) => ["double", "ballon-cl"].includes(x[0])))
  assert(q[3].every(([, value]) => /^\d{4} · (WC|EURO|UCL) \d{4}/.test(value)));
assert(!top.some((x) => x.q[1].includes("2012/13–2023/24")));
for (const [mode, must, banned] of [
  [
    6,
    "Cristiano Ronaldo|Fabinho",
    [
      "Lionel Messi|Neymar",
      "Cristiano Ronaldo|Karim Benzema",
      "Mohamed Salah|Sadio Mané",
      "Harry Kane|Son Heung-min",
    ],
  ],
  [
    7,
    "Joshua Zirkzee|Hansi Flick",
    [
      "Mohamed Salah|Jürgen Klopp",
      "Cristiano Ronaldo|Zinedine Zidane",
      "Lionel Messi|Pep Guardiola",
      "Thierry Henry|Arsène Wenger",
    ],
  ],
]) {
  for (let d = 0; d < 3; d++) {
    const used = new Set();
    const first = nextRound(db, {}, mode, d, 1);
    assert(first.q.some(([a, b]) => a + "|" + b === must));
    const bank = bankFor(db, mode, d);
    for (const { q } of bank) {
      assert.equal(new Set(q.flatMap((row) => row.slice(0, 2))).size, 10);
      assert.equal(new Set(q.map((row) => row[2].slice(0, -11))).size, 5);
      for (const [a, b, date, match] of q) {
        assert(/ [12]\d{3}-\d{2}-\d{2}$/.test(date) && /^\d+$/.test(match));
        used.add(a + "|" + b);
      }
    }
    assert.equal(used.size, pairs[mode - 6].length);
    assert(used.has(must));
    for (const pair of banned) assert(!used.has(pair));
    const history = {},
      rand = randomSource(4456);
    let last = [];
    for (let i = 0; i < 100; i++) {
      const r = nextRound(db, history, mode, d, 1, rand);
      assert(!r.people.some((id) => last.includes(id)));
      last = r.people;
    }
  }
}
console.log(
  "Nine modes, themed tens, all rare pairs and recent participant checks passed",
);

import { coachRankings, firstCoach } from "./rankings.js";

import { paths, pairs, conflicts } from "./catalog.js";
export const modes = [
  "Top 10",
  "Connections",
  "Link",
  "Impostor",
  null, // Retired ID. Preserve the statistics and link IDs of all other games.
  "Missing Players",
  "Unexpected Teammates",
  "Unexpected Coaches",
  "Transfer Detective",
  "Career Order",
];
export const modeIds = modes.flatMap((name, id) => (name ? [id] : []));
export const shuffle = (list, rand = Math.random) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const club = (x) => x.slice(5).replace(/^\*/, "");
export const unique = (a) => new Set(a).size === a.length;
export function compatible(a, b) {
  return (
    new Set([a[0], a[1], b[0], b[1]]).size === 4 &&
    a[2].slice(0, -11) !== b[2].slice(0, -11) &&
    !conflicts[a[0]]?.includes(b[1]) &&
    !conflicts[b[0]]?.includes(a[1])
  );
}
export function randomSource(seed) {
  let state = seed;
  return () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}

const cache = new WeakMap();
const matchKey = (x) => x[1] + x[2];
const keyOf = (ids) => [...ids].sort().join("|");
// Sample a bounded bank instead of materialising every five-row subset.
// Build a matching with no other known valid edge across the two columns.
function pairingBank(m) {
  const pool = pairs[m - 6],
    rows = new Map(),
    rand = randomSource(480 + m);
  for (let attempt = 0; attempt < 12000 && rows.size < 1800; attempt++) {
    const chosen = [];
    const order = shuffle(pool, rand);
    if (!attempt) order.unshift(pool[0]);
    for (const pair of order) {
      if (chosen.every((other) => compatible(pair, other))) chosen.push(pair);
      if (chosen.length === 5) break;
    }
    if (chosen.length === 5)
      rows.set(keyOf(chosen.map((row) => row[3])), chosen);
  }
  return [...rows.values()];
}
// A bank entry is a playable set of facts, independent of card order, language and seed.
export function bankFor(db, m, d = 1, n = 1) {
  if (!modeIds.includes(m)) throw new RangeError("Unknown game");
  if (!cache.has(db)) cache.set(db, new Map());
  const banks = cache.get(db);
  const id = [m, [5, 9].includes(m) ? d : 0, m === 5 ? n : 1].join("/");
  if (banks.has(id)) return banks.get(id);
  const out = [];
  const put = (q, key, topic, people, extra = {}) =>
    out.push({ q, key, topic, people, ...extra });
  const rng = randomSource(1020 + m);
  const byName = Object.fromEntries(
    Object.entries(db.players).map(([k, v]) => [v, k]),
  );
  const mix = (a) => shuffle(a, rng);
  if (m === 0)
    for (const x of [...coachRankings, ...db.rank]) {
      const people = x[3].map((y) => y[0]);
      put(
        x,
        x.slice(0, 3).join("|") + "|" + x[5],
        x[4]
          ? "coach"
          : ["club-xi", "national-xi", "double-start"].includes(x[5])
            ? "lineup"
            : x[5],
        people,
      );
    }
  if (m === 1)
    for (const row of db.boards) {
      const people = row.flatMap((x) => x[1]);
      put(row, keyOf(people), keyOf(row.map((x) => x[0])), people, {
        traits: row.map((x) => x[0]),
      });
    }
  if (m === 2)
    for (const row of db.links) {
      const people = row[1].map((x) => x[0]);
      put(row, row[0] + ":" + keyOf(people), row[0], [row[0], ...people], {
        mixed: row[1].some((x) => x[5] === "WC"),
        diverse:
          new Set(row[1].filter((z) => z[5] !== "WC").map((z) => z[1])).size >=
          3,
      });
    }
  if (m === 3) {
    for (const x of db.fixtures) {
      const members = x[4].map((y) => y[0]);
      const others = [
        ...new Set(
          db.fixtures
            .filter(
              (y) =>
                y[0] === x[0] &&
                y[2] !== x[2] &&
                Math.abs(+y[2].slice(0, 4) - +x[2].slice(0, 4)) < 10,
            )
            .flatMap((y) => y[4].map((z) => z[0])),
        ),
      ].filter((p) => !members.includes(p));
      // An incomplete XI may never supply negative evidence about an omitted player.
      if (others.length < 5 || members.length !== 11) continue;
      for (let i = 0; i < 5; i++) {
        const answers = mix(members).slice(0, 5),
          people = [...answers, ...mix(others).slice(0, 5)];
        put(x, matchKey(x) + x[0] + keyOf(people), matchKey(x), people, {
          answers,
        });
      }
    }
  }
  if (m === 5)
    for (const x of db.pitch) {
      if (n === 1 && x[3] === "final") continue;
      const pool = x[4].map((y) => y[0]).filter((p) => d || db.levels[p] !== 2);
      const hide = (answers) =>
        put(x, matchKey(x) + x[0] + keyOf(answers), matchKey(x), answers, {
          answers,
        });
      if (n === 1) pool.forEach((p) => hide([p]));
      else for (let i = 0; i < 12; i++) hide(mix(pool).slice(0, 3));
    }
  if (m === 6 || m === 7)
    for (const q of pairingBank(m)) {
      const people = q.flatMap((x) => x.slice(0, 2).map((n) => byName[n] || n));
      put(q, keyOf(q.map((x) => x[0] + "+" + x[1])), keyOf(people), people);
    }
  if (m >= 8)
    for (const [person, ...all] of paths) {
      const people = [byName[person]];
      if (m === 8) {
        all.forEach((x, index) => {
          if (all.filter((y) => club(y) === club(x)).length === 1)
            put(all, person + "|" + club(x), person, people, { index, person });
        });
      } else if (all.length >= 5) {
        const width = Math.min(all.length, d === 0 ? 5 : 10);
        for (let i = 0; i <= all.length - width; i++) {
          const q = all.slice(i, i + width);
          put(q, person + "|" + q.join("|"), person, people, { person });
        }
      }
    }
  const bank = [...new Map(out.map((x) => [x.key, x])).values()];
  banks.set(id, bank);
  return bank;
}
export function generate(db, m, seed, d = 1, n = 1) {
  const mixRandom = randomSource(seed),
    mix = (a) => shuffle(a, mixRandom);
  const bank = bankFor(db, m, d, n);
  const item =
    bank[
      m === 0 && coachRankings[seed - firstCoach]
        ? seed - firstCoach
        : seed % bank.length
    ];
  const { q, key, topic, people, traits } = item;
  const r = {
    m,
    seed,
    d,
    n,
    key,
    topic,
    people,
    traits,
    errors: 0,
    hints: 0,
    seen: [],
    found: [],
    sel: [],
    done: 0,
    max: [0, 6, 5, 2, null, n === 1 ? 4 : 6, 4, 4, 3, 3][m],
  };
  if (m !== 1) r.q = q;
  if (m === 0) r.answers = q[3].map((x) => x[0]);
  if (m === 1) {
    r.groups = q.map(([index, ids]) => ({
      ids,
      index,
      label: db.criteria[index].label,
    }));
    r.order = mix(people);
    r.answers = [0, 1, 2, 3];
  }
  if (m === 2) r.answers = [q[0]];
  if (m === 3 || m === 5) r.answers = item.answers;
  if (m === 3) r.order = mix(people);
  if (m === 8) r.index = item.index;
  if (m === 6 || m === 7) {
    r.q = mix(q);
    r.answers = [0, 1, 2, 3, 4];
    r.order = mix(r.answers);
    // Keep at most one correct horizontal match. An occasional match on
    // the same line means the player cannot rule that line out, either.
    while (r.order.filter((x, i) => x === i).length > 1)
      r.order.push(r.order.shift());
  }
  if (m >= 8) {
    r.person = item.person;
    r.fragment = true;
    if (m === 8) r.answers = [club(q[r.index])];
    else {
      r.answers = q.map((_, i) => i);
      r.order = mix(r.answers);
      if (r.order.every((x, i) => label(r, x) === label(r, i)))
        r.order.push(r.order.shift());
    }
  }
  return r;
}
export function remember(history, r) {
  const { m, key, topic, people, traits, n } = r,
    h = (history[m] ??= { recent: [], cycles: {} });
  if (h.recent[0]?.seed === r.seed && h.recent[0]?.key === key) return;
  h.recent.unshift({ key, topic, people, traits, n, seed: r.seed });
  h.recent.length = Math.min(30, h.recent.length);
  const cycle = (h.cycles[m === 5 ? n : 1] ??= []);
  if (!cycle.includes(key)) cycle.push(key);
  if (m === 2)
    h.balance = Math.max(
      -4,
      Math.min(
        4,
        (h.balance || 0) + 0.2 - (r.q[1].some((z) => z[5] === "WC") ? 1 : 0),
      ),
    );
}
export function nextRound(db, history, m, d, n, rand = Math.random) {
  const bank = bankFor(db, m, d, n),
    h = (history[m] ??= { recent: [], cycles: {} }),
    last = h.recent[0];
  const avoid = new Set(h.recent.map((x) => x.key));
  const slot = m === 5 ? n : 1;
  const cycle = (h.cycles[slot] ??= []);
  const used = new Set(cycle);
  let choices = bank.filter((x) => !used.has(x.key) && !avoid.has(x.key));
  if (!choices.length) {
    // Exhaust even a small bank before restarting it, then protect the cycle boundary.
    const rest = bank.filter((x) => !used.has(x.key));
    if (rest.length && bank.length <= 30) choices = rest;
    else {
      cycle.length = 0;
      choices = bank.filter(
        (x) => x.key !== last?.key && (bank.length <= 30 || !avoid.has(x.key)),
      );
    }
  }
  if (m === 0 && choices.length > 1) {
    // Separate sets on starting lineups, even near the end of a cycle.
    const counts = new Map();
    for (const { topic } of choices)
      counts.set(topic, (counts.get(topic) || 0) + 1);
    const majority = choices.filter(
      (x) =>
        x.topic !== last?.topic && counts.get(x.topic) > choices.length / 2,
    );
    if (majority.length) choices = majority;
  }
  const different = choices.filter((x) => x.topic !== last?.topic);
  if (different.length) choices = different;
  else if (bank.length > 30) {
    const freshTopic = bank.filter(
      (x) => !avoid.has(x.key) && x.topic !== last?.topic,
    );
    if (freshTopic.length) choices = freshTopic;
  }
  if (m === 1 && last) {
    const goals = (x) =>
      x.traits.some((k) => db.criteria[k].family === "GOAL_RECORD");
    if (goals(last)) {
      const other = choices.filter((x) => !goals(x));
      if (other.length) choices = other;
    }
  }
  if (m === 2) {
    const mixed =
      rand() < Math.min(0.6, Math.max(0.02, 0.2 + (h.balance || 0) * 0.14));
    const pool = choices.filter((x) => x.mixed === mixed);
    if (pool.length) choices = pool;
  }
  if (m === 6 || m === 7) {
    // When possible leave the last two sets of participants out entirely.
    for (const depth of [2, 1]) {
      const shown = new Set(h.recent.slice(0, depth).flatMap((x) => x.people));
      const fresh = choices.filter((x) =>
        x.people.every((id) => !shown.has(id)),
      );
      if (fresh.length) {
        choices = fresh;
        break;
      }
    }
  }
  const freq = new Map(),
    traits = new Set();
  h.recent.slice(0, 8).forEach((row, i) => {
    for (const p of row.people) freq.set(p, (freq.get(p) || 0) + 1 / (1 + i));
    if (i < 2) for (const trait of row.traits || []) traits.add(trait);
  });
  let best = -Infinity,
    chosen;
  for (const x of choices) {
    let score = rand() * 3;
    const near = h.recent.findIndex((row) => row.topic === x.topic);
    if (near >= 0) score -= 6 / (1 + near * 0.35);
    for (const p of x.people) score -= (freq.get(p) || 0) * 0.62;
    for (const k of x.traits || []) if (traits.has(k)) score -= 1.4;
    if (m === 2 || m === 5)
      score +=
        x.people
          .slice(0, m === 2 ? 1 : n)
          .reduce((sum, p) => sum + (1 - d) * (1 - db.levels[p]), 0) /
        (m === 2 ? 1 : n);
    if (m === 2 && x.diverse) score += 0.5;
    if (m === 2 && near >= 0) score -= 3;
    if ([1, 3, 6, 7].includes(m))
      score +=
        (1 - d) *
        x.people.reduce((sum, p) => sum + (db.levels[p] === 0 ? 0.12 : 0), 0);
    if (m === 8 && d === 0 && db.clubs.indexOf(club(x.q[x.index])) < 24)
      score += 1.2;
    if ([3, 5].includes(m) && x.q[2] < "2010") score -= 0.45;
    if (score > best) {
      best = score;
      chosen = x;
    }
  }
  if (m === 0 && !last) chosen = bank[coachRankings.length];
  if ((m === 6 || m === 7) && !last) chosen = bank[0];
  const index = bank.indexOf(chosen);
  const seed =
    Math.floor(rand() * Math.floor(4294967295 / bank.length)) * bank.length +
    index;
  const r = generate(db, m, seed, d, n);
  remember(history, r);
  return r;
}
export const label = (r, x) => r.q[x].slice(5);
export function check(r, input) {
  if (r.done) return;
  const { m, answers, found } = r;
  if (
    m === 1 &&
    (!Array.isArray(input) || input.length !== 4 || !unique(input))
  )
    return;
  const key = JSON.stringify(m === 1 ? [...input].sort() : input);
  if (r.seen.includes(key)) return "repeat";
  r.seen.push(key);
  let ok = false,
    msg = "bad";
  if (m === 1) {
    const counts = r.groups.map(
      (g) => g.ids.filter((id) => input.includes(id)).length,
    );
    if (counts.includes(3)) msg = "one";
    if (counts.includes(4)) {
      found.push(counts.indexOf(4));
      ok = true;
    }
  } else if (m === 6 || m === 7) {
    if (input[0] === input[1]) {
      found.push(input[0]);
      ok = true;
    }
  } else if (m === 9) {
    input.forEach((x, i) => {
      if (label(r, x) === label(r, i) && !found.includes(i)) found.push(i);
    });
    ok = found.length === answers.length;
  } else if (answers.includes(input)) {
    found.push(input);
    ok = true;
  }
  if (!ok) r.errors++;
  if (found.length === answers.length) r.done = 1;
  else if (r.max && r.errors >= r.max) r.done = -1;
  r.sel = [];
  return ok ? "good" : msg;
}

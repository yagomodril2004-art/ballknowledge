import { coachRankings, firstCoach } from "./rankings.js";
import { bankFor } from "./easy.js";
import { paths, pairs, conflicts, beginnerPairs } from "./catalog.js";
export const modes = [
  "Top 10",
  "Connections",
  "Link",
  "Impostor",
  "Guess the Goal",
  "Missing Players",
  "Unexpected Teammates",
  "Unexpected Coaches",
  "Transfer Detective",
  "Career Order",
];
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
    a[0] !== b[0] &&
    a[1] !== b[1] &&
    !conflicts.some(
      ([p, s]) =>
        (p === a[0] && s.split(",").includes(b[1])) ||
        (p === b[0] && s.split(",").includes(a[1])),
    )
  );
}
export function generate(db, m, seed, d = 1, n = 1) {
  let state = seed;
  const rand = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const mix = (a) => shuffle(a, rand),
    pick = (a) => a[Math.floor(rand() * a.length)];
  const r = {
    m,
    seed,
    d,
    n,
    errors: 0,
    hints: 0,
    seen: [],
    found: [],
    sel: [],
    done: 0,
    max: [0, 6, 5, 2, 5, n === 1 ? 4 : 6, 4, 4, 3, 3][m],
  };
  const easy = d === 0;
  const bank = bankFor(db, d);
  const { clips } = db;
  if (m === 0) {
    r.q = coachRankings[seed - firstCoach] ?? pick(bank.ranks);
    r.answers = r.q[3].map((x) => x[0]);
  }
  if (m === 1) {
    r.groups = [];
    const used = new Set();
    for (const x of mix(bank.groups)) {
      if (used.has(x[0])) continue;
      const ids = mix(bank.ids(x)).slice(0, 4);
      if (ids.some((id) => r.groups.some((g) => g.ids.includes(id)))) continue;
      used.add(x[0]);
      r.groups.push({ ids, label: x[0] + " · " + x[2] + " · " + x[1] });
      if (used.size === 4) break;
    }
    r.order = mix(r.groups.flatMap((g) => g.ids));
    r.answers = [0, 1, 2, 3];
  }
  if (m === 2) {
    const [id, clues] = pick(bank.links);
    r.q = [
      id,
      easy
        ? [...clues].sort((a, b) => db.levels[a[0]] - db.levels[b[0]])
        : clues,
    ];
    r.answers = [id];
  }
  if (m === 3) {
    r.q = pick([...bank.opponents.keys()]);
    const other = bank.opponents.get(r.q);
    r.answers = mix(bank.ids(r.q)).slice(0, 5);
    r.order = mix([...r.answers, ...mix(bank.ids(other)).slice(0, 5)]);
  }
  if (m === 5) {
    const candidates = (x) =>
      bank.names(x).filter((id) => !easy || bank.star(id));
    const pool = db.pitch.filter(
      (x) =>
        candidates(x).length >= n &&
        (n === 3
          ? ["final", "semi-finals", "quarter-finals"].includes(x[3])
          : x[3] !== "final"),
    );
    r.q = pick(pool);
    r.answers = mix(candidates(r.q)).slice(0, n);
  }
  if (m === 4) {
    r.index = seed % clips.length;
    r.q = clips[r.index];
    r.answers = [r.q[0]];
  }
  if (m === 6 || m === 7) {
    const rows = mix((easy ? beginnerPairs : pairs)[m - 6]);
    function solve(chosen, start) {
      if (chosen.length === 5) return chosen;
      for (let j = start; j < rows.length; j++) {
        if (!chosen.every((x) => compatible(x, rows[j]))) continue;
        const solution = solve([...chosen, rows[j]], j + 1);
        if (solution) return solution;
      }
    }
    r.q = solve([], 0);
    if (r.q.length < 5) throw Error("Pairs");
    r.answers = [0, 1, 2, 3, 4];
    r.order = mix(r.answers);
  }
  if (m >= 8) {
    const width = easy ? 5 : 10;
    const uniqueSteps = (steps) =>
      steps
        .map((_, i) => i)
        .filter(
          (i) =>
            steps.filter((x) => club(x) === club(steps[i])).length === 1 &&
            (!easy || db.clubs.slice(0, 24).includes(club(steps[i]))),
        );
    const windows = (steps) => {
      const out = [];
      for (let i = 0; i <= steps.length - width; i++) {
        const part = steps.slice(i, i + width);
        if (!easy || unique(part.map(club))) out.push(part);
      }
      return out;
    };
    const eligible = paths.filter(([, ...steps]) =>
      m === 8
        ? uniqueSteps(steps).length
        : steps.length >= 5 && (!easy || windows(steps).length),
    );
    const [person, ...steps] = eligible[seed % eligible.length];
    r.person = person;
    r.fragment = true;
    r.q = m === 9 && steps.length > width ? pick(windows(steps)) : steps;
    if (m === 8) {
      r.index = pick(uniqueSteps(steps));
      r.answers = [club(steps[r.index])];
    } else {
      r.answers = r.q.map((_, i) => i);
      do {
        r.order = mix(r.answers);
      } while (r.order.every((x, i) => label(r, x) === label(r, i)));
    }
  }

  return r;
}
export const label = (r, x) => r.q[x].slice(5);
export function check(r, input) {
  if (r.done) return;
  const { m, answers, found } = r;
  const key = JSON.stringify(input);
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

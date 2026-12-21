import { paths, pairs, conflicts } from "./catalog.js";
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
  const { pitch, rank, links, clips } = db;
  const byYear = (x) =>
    d === 1 || (d === 0 ? x.slice(0, 4) >= 2002 : x.slice(0, 4) < 2002);
  const both = complete(pitch);
  const pool = pitch.filter((x) => byYear(x[2]));
  if (m === 0) {
    r.q = pick(
      rank.filter((x) => d === 1 || (d === 0 ? x[0] === "★" : x[0] !== "★")),
    );
    r.answers = r.q[3].map((x) => x[0]);
  }
  if (m === 1) {
    r.groups = [];
    const used = new Set();
    for (const x of mix(pool)) {
      if (used.has(x[0])) continue;
      const ids = mix(x[4].map((z) => z[0])).slice(0, 4);
      if (ids.some((id) => r.groups.some((g) => g.ids.includes(id)))) continue;
      used.add(x[0]);
      r.groups.push({ ids, label: x[0] + " · " + x[2] + " · " + x[1] });
      if (used.size === 4) break;
    }
    r.order = mix(r.groups.flatMap((g) => g.ids));
    r.answers = [0, 1, 2, 3];
  }
  if (m === 2) {
    r.q = pick(links.filter((x) => byYear(x[1][0][1].split(" · ")[1])));
    r.answers = [r.q[0]];
  }
  if (m === 3 || m === 5) {
    r.q = pick(
      m === 5
        ? pool.filter((x) =>
            n === 3
              ? ["final", "semi-finals", "quarter-finals"].includes(x[3])
              : x[3] !== "final",
          )
        : pool.filter((x) => both.has(x[1] + x[2])),
    );
    const ids = mix(r.q[4].map((x) => x[0]));
    r.answers = ids.slice(0, m === 3 ? 5 : n);
    if (m === 3) {
      const other = pitch.find(
        (x) => x[1] === r.q[1] && x[2] === r.q[2] && x[0] !== r.q[0],
      );
      if (!other) throw Error("Missing opponent");
      r.order = mix([
        ...r.answers,
        ...mix(other[4].map((x) => x[0])).slice(0, 5),
      ]);
    }
  }
  if (m === 4) {
    r.index = seed % clips.length;
    r.q = clips[r.index];
    r.answers = [r.q[0]];
  }
  if (m === 6 || m === 7) {
    const rows = mix(pairs[m - 6]);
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
    let [person, ...steps] = paths[seed % paths.length];
    r.person = person;
    r.fragment = steps.length > 10;
    let start = Math.floor(rand() * Math.max(1, steps.length - 9));
    r.q = m === 9 ? steps.slice(start, start + 10) : steps;
    if (m === 8) {
      r.index = pick(
        steps
          .map((_, i) => i)
          .filter(
            (i) => steps.filter((x) => club(x) === club(steps[i])).length === 1,
          ),
      );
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
let previous, paired;
function complete(pitch) {
  if (previous !== pitch) {
    previous = pitch;
    paired = new Set();
    const seen = new Set();
    for (const x of pitch) {
      const k = x[1] + x[2];
      if (seen.has(k)) paired.add(k);
      seen.add(k);
    }
  }
  return paired;
}

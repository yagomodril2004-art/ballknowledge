import { pairs, beginnerPairs } from "../catalog.js";
import facts from "../data/club-facts.json" with { type: "json" };
const rows = [...pairs, ...beginnerPairs].flat();
const all = Object.fromEntries(
  rows.map(([p]) => [
    p,
    rows
      .map((x) => x[1])
      .filter(
        (x) => facts.edges[p]?.includes(x) || facts.coaches[p]?.includes(x),
      ),
  ]),
);
console.log(JSON.stringify(all));

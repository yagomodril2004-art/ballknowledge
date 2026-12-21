// Precompute the eligible groups once, preserving the source order for shared links.
const banks = new WeakMap();
export function bankFor(db, d) {
  if (!banks.has(db)) banks.set(db, []);
  const cached = banks.get(db);
  if (cached[d]) return cached[d];
  const easy = d === 0,
    expert = d === 2;
  const known = (id) => db.levels[id] <= 1;
  const star = (id) => db.levels[id] === 0;
  const names = (x) => x[4].map(([id]) => id);
  const ids = (x) => names(x).filter((id) => !easy || known(id));
  const teams = db.groups.filter((x) => !easy || x[2] >= "2006");
  const groups = teams.filter((x) => ids(x).length >= 4);
  const opponents = new Map();
  for (const x of groups) {
    const other = groups.find(
      (y) => y[1] === x[1] && x[2] === y[2] && x[0] !== y[0],
    );
    if (other && ids(x).length >= 5 && ids(other).length >= 5)
      opponents.set(x, other);
  }
  const ranks = db.rank.filter((x) =>
    easy ? x[3].filter(([p]) => star(p)).length >= 6 : !expert || x[0] !== "★",
  );
  const links = db.links.filter(([p, group]) =>
    easy
      ? star(p) && group.filter(([id]) => known(id)).length >= 3
      : !expert || !star(p),
  );

  return (cached[d] = {
    star,
    known,
    names,
    ids,
    groups,
    opponents,
    ranks,
    links,
  });
}

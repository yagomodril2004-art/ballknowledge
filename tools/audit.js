import { question } from "../rankings.js";
import assert from "node:assert/strict";
import { writeFileSync, existsSync } from "node:fs";
import db from "../public/db.json" with { type: "json" };
import images from "../public/media/credits.json" with { type: "json" };
import assets from "../assets.json" with { type: "json" };
import frames from "../portraits.json" with { type: "json" };
import tm from "../data/club-facts.json" with { type: "json" };
import {
  bankFor,
  nextRound,
  modes,
  modeIds,
  randomSource,
  generate,
  club,
  check,
} from "../engine.js";
import { paths, pairs, conflicts } from "../catalog.js";
const name = (p) => db.players[p] || p;
const count = (arr) => {
  const c = new Map();
  for (const x of arr) c.set(x, (c.get(x) || 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1]);
};
const summary = (arr, n) =>
  count(arr)
    .slice(0, n)
    .map(([v, i]) => v + " × " + i)
    .join(", ");
const url = (r) =>
  "https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-" +
  [r.m, r.seed, r.d, r.n].join("-");
const output = [];
const line = (s) => output.push(s, "");
const grid = (a) => a.map((x) => "| " + x.join(" | ") + " |").join("\n");
function table(head, rows) {
  line(grid([head, head.map(() => "---"), ...rows]));
}
const used = new Set();
let invalid = 0,
  ambiguous = 0,
  multi = 0;
function covers(masks, free = 65535) {
  if (!free) return 1;
  let count = 0;
  for (const mask of masks)
    if ((mask & free) === mask && mask & (free & -free))
      count += covers(masks, free ^ mask);
  return count;
}
for (const board of db.boards) {
  const members = board.flatMap(([i, ids]) => {
    used.add(i);
    return ids;
  });
  assert.equal(new Set(members).size, 16);
  const rules = board.map(([i]) => db.criteria[i]);
  if (new Set(rules.map((x) => x.family)).size !== 4) invalid++;
  if (rules.filter((x) => x.family === "HISTORIC_MATCH").length > 1) multi++;
  assert.deepEqual(rules.map((x) => x.difficulty).sort(), [1, 2, 2, 3]);
  const tiers = [0, 1, 2].map(
    (n) => members.filter((p) => db.levels[p] === n).length,
  );
  assert(["2,10,4", "3,10,3", "3,9,4"].includes(tiers.join()));
  for (const [i, ids] of board)
    assert(ids.length === 4 && ids.every((p) => db.criteria[i].proof[p]));
  const masks = new Set();
  for (const rule of db.criteria) {
    const matching = members
      .map((p, j) => (rule.proof[p] ? 1 << j : 0))
      .filter(Boolean);
    assert(matching.length <= 4);
    if (matching.length === 4) masks.add(matching.reduce((a, b) => a | b, 0));
  }
  if (covers(masks) !== 1) ambiguous++;
  assert.equal(masks.size, 4);
}
assert.equal(invalid + ambiguous + multi, 0);
const sources = new Set(
  tm.links.map(([a, b, c, t, o, id]) => [a, b, c, t, id].join("|")),
);
const graph = new Map();
function edge(a, b) {
  if (!graph.has(a)) graph.set(a, new Set());
  graph.get(a).add(b);
}
for (const [a, neighbours] of Object.entries(tm.edges))
  for (const b of neighbours) edge(a, b);
let over = 0;
for (const [target, clues] of db.links) {
  assert.equal(new Set(clues.map((x) => x[0])).size, 5);
  assert.equal(clues.length, 5);
  const clubs = clues.filter((x) => x[5] !== "WC");
  if (clubs.length < 4) over++;
  if (new Set(clubs.map((x) => x[1])).size >= 3)
    assert(count(clubs.map((x) => x[1]))[0][1] <= 2);
  for (const [p, c, t, o, id, comp] of clues) {
    const a = name(target),
      b = name(p);
    assert(a !== b && db.players[p] && db.players[target] && o && t && c);
    if (comp === "WC") assert(!tm.edges[a]?.includes(b) && id.startsWith("M-"));
    else if (id === "UEL-20100401")
      assert(
        [a, b].sort().join("|") === "David Luiz|Ángel Di María" &&
          t === "2010-04-01",
      );
    else assert(sources.has([...[a, b].sort(), c, t, id].join("|")));
    edge(a, b);
    edge(b, a);
  }
}
for (const [target, clues] of db.links) {
  const sets = clues.map(([p]) => graph.get(name(p)));
  assert.deepEqual(
    [...sets[0]].filter((x) => sets.every((s) => s.has(x))),
    [name(target)],
  );
}
assert.equal(over, 0);
assert.equal(Object.keys(images).length, Object.keys(assets).length);
for (const [subject, meta] of Object.entries(images)) {
  assert.equal(assets[subject], meta.id);
  if (!meta.club && frames[meta.id]) {
    const [w, x, y] = frames[meta.id];
    assert(w >= 100 && x <= 0 && y <= 0 && w + x >= 99.8, subject);
  }
  assert(
    meta.artist &&
      meta.license &&
      meta.file &&
      meta.terms &&
      existsSync("public/media/" + meta.id + ".webp"),
  );
}
for (const mode of [6, 7])
  for (const d of [0, 1]) {
    for (const { q } of bankFor(db, mode, d))
      for (const [p, b] of q)
        for (const [, alt] of q)
          if (alt !== b) assert(!conflicts[p]?.includes(alt));
  }
let repeat = generate(db, 1, 11);
const wrong = [...repeat.groups[0].ids.slice(0, 3), repeat.groups[1].ids[0]];
assert.equal(check(repeat, wrong), "one");
assert.equal(check(repeat, wrong.reverse()), "repeat");
assert.equal(repeat.errors, 1);
const runs = [],
  report = [],
  detail = {};
const periods = (m, r) => {
  if (m === 0) return [r.q[1]];
  if (m === 1)
    return r.groups.flatMap(({ index, ids }) =>
      ids.map((id) => db.criteria[index].proof[id]),
    );
  if (m === 2) return r.q[1].map((x) => x[2]);
  if (m <= 5) return [r.q[2]];
  if (m <= 7) return r.q.map((x) => x[2]);
  return r.q;
};
const themes = (m, r) => {
  if (m === 0)
    return [{ "Premier League": "PL", "La Liga": "Liga" }[r.q[5]] || r.q[5]];
  if (m === 1) return r.groups.map((g) => db.criteria[g.index].family);
  if (m === 2) return [r.q[1].some((x) => x.at(-1) === "WC") ? "4+1" : "5+0"];
  if (m <= 5) return [r.q[6]];
  if (m <= 7) return r.q.map((x) => x[2].split(/ \d{4}/)[0]);
  return [m === 8 ? club(r.q[r.index]) : r.person];
};
line("# BallKnowledge · контрольный прогон");
line(
  "По 100 последовательных показов через тот же выборщик, что и в меню. Лёгкий уровень, начальное состояние генератора 301 плюс постоянный ID режима. Для Missing Players выполнены две серии. История заполнена при показе. Уникальность считается по составу задания, порядок карточек не учитывается.",
);
for (const m of modeIds)
  for (const n of m === 5 ? [1, 3] : [1]) {
    const history = {},
      rand = randomSource(301 + m);
    const bank = bankFor(db, m, 0, n),
      rounds = [],
      people = [],
      topics = [],
      years = [];
    for (let i = 0; i < 100; i++) {
      const r = nextRound(db, history, m, 0, n, rand);
      if (bank.length > 30)
        assert(!rounds.slice(-30).some((x) => x.key === r.key));
      assert.notEqual(rounds.at(-1)?.key, r.key);
      if ([0, 2, 3, 5, 8, 9].includes(m))
        assert.notEqual(rounds.at(-1)?.topic, r.topic, modes[m]);
      assert.deepEqual(
        JSON.parse(JSON.stringify(r)),
        JSON.parse(JSON.stringify(generate(db, m, r.seed, r.d, n))),
      );
      if (m === 1 && rounds.length && themes(m, r).includes("GOAL_RECORD"))
        assert(!themes(m, rounds.at(-1)).includes("GOAL_RECORD"));
      rounds.push(r);
      topics.push(...themes(m, r));
      people.push(
        ...(m === 5 ? r.q[4].map((z) => name(z[0])) : r.people.map(name)),
      );
      for (const text of periods(m, r)) {
        const year = String(text).match(/(?:19|20)\d{2}/)?.[0];
        years.push(
          !year
            ? "без года"
            : year < 2000
              ? "до 2000"
              : year < 2010
                ? "2000–09"
                : year < 2020
                  ? "2010–19"
                  : "2020+",
        );
      }
    }
    const distinct = new Set(rounds.map((x) => x.key)).size;
    const mode = modes[m] + (m === 5 ? " × " + n : "");
    report.push([
      mode,
      bank.length,
      bankFor(db, m, 1, n).length,
      100,
      distinct,
      100 - distinct,
      new Set(rounds.map((x) => x.topic)).size,
    ]);
    detail[mode] = {
      themes: count(topics),
      years: count(years),
      participants: count(people),
      seeds: rounds.map((r) => r.seed),
    };
    runs[m] = rounds;
  }
table(
  [
    "Режим",
    "Лёгкий банк",
    "Средний банк",
    "Запусков",
    "Разных",
    "Повторов",
    "Тем или целей",
  ],
  report,
);
line(
  "В столбце тем учитывается клуб или предмет рейтинга, набор признаков, цель Link, матч, набор пар или карьера. Варианты скрытых игроков считаются отдельно. В банках разных уровней есть пересечения. Складывать их размеры нельзя.",
);
line("## Темы, периоды и частота");
line(
  "Первые пять тем и три частых участника в каждом режиме. Для составов считаются все 11 игроков. В парах учитываются обе колонки. В рейтингах используется начало периода. Для групп, связей, пар и карьер считаются датированные факты, поэтому сумма бывает больше ста. Ранние даты относятся к ЧМ-1998, победителям «Золотого мяча» и этапам карьеры. Полная выборка находится в [audit.json](data/audit.json).",
);
table(
  ["Режим", "Темы", "Периоды", "Участники"],
  Object.entries(detail).map(([m, x]) => [
    m,
    ...[x.themes.slice(0, 5), x.years, x.participants.slice(0, 3)].map((y) =>
      y.map(([k, v]) => k + " × " + v).join(", "),
    ),
  ]),
);
line("## Top 10");
line(
  "В активном наборе 39 тематических десяток и два клубных рейтинга тренеров. Вопрос о двух трофеях открывается первым. В заданиях с повторными победителями год обозначает последнюю победу за указанный период. У составов и серий пенальти места служат номерами строк.",
);
table(
  ["Задание", "Тема"],
  bankFor(db, 0).map(({ q }, seed) => [
    "[" +
      question(q, 0) +
      "](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-" +
      seed +
      "-0-1)",
    q[4] ? "coach" : q[5],
  ]),
);
line("## Неожиданные пары");
for (const [i, rows] of pairs.entries()) {
  const m = 6 + i;
  const seen = new Set(
    runs[m].flatMap((r) => r.q.map(([a, b]) => a + "|" + b)),
  );
  const repeats = runs[m]
    .slice(1)
    .filter((r, j) =>
      r.people.some((p) => runs[m][j].people.includes(p)),
    ).length;
  line(
    "### [" +
      modes[m] +
      "](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-" +
      m +
      "-3600-0-1)",
  );
  line(
    "В 100 партиях показано " +
      seen.size +
      " из " +
      rows.length +
      " разных связей. Раунды с повтором участника предыдущей игры — " +
      repeats +
      ". В каждой сетке пять разных клубов. Для каждой связи указан один подтверждающий матч.",
  );
  table(
    ["Игрок", i ? "Тренер" : "Одноклубник", "Команда и дата", "Протокол"],
    rows.map(([a, b, e, id]) => [
      a,
      b,
      e,
      "[" +
        id +
        "](https://www.transfermarkt.com/spielbericht/index/spielbericht/" +
        id +
        ")",
    ]),
  );
}
line("## Connections");
line(
  `Проверены все ${db.boards.length} сеток. В них использовано ${used.size} из ${db.criteria.length} признаков. Повтор семейств в одной сетке — ${invalid}. Несколько групп по матчам — ${multi}. Неоднозначные разбиения по каталогу — ${ambiguous}. Для каждой сетки проверены пересечения со всеми критериями, затем независимый перебор разбиений по битовым маскам. На поле всегда ровно четыре подходящие четвёрки.`,
);
line(
  "Семейства в серии из 100 сеток. " +
    summary(runs[1].flatMap((r) => themes(1, r))) +
    ".",
);
line(
  "Состав A/B/C. " +
    summary(
      runs[1].map((r) =>
        [0, 1, 2]
          .map((l) => r.order.filter((p) => db.levels[p] === l).length)
          .join("/"),
      ),
    ) +
    ".",
);
for (const [i, r] of runs[1].slice(0, 3).entries()) {
  line(`### [Сетка ${i + 1}](${url(r)})`);
  table(
    ["1", "2", "3", "4"],
    [0, 4, 8, 12].map((j) => r.order.slice(j, j + 4).map(name)),
  );
  for (const { index, ids } of r.groups) {
    const rule = db.criteria[index];
    line(
      "**" +
        rule.label[0] +
        "** — " +
        ids.map((id) => name(id) + " (" + rule.proof[id] + ")").join(", ") +
        ".",
    );
  }
}
line("## Link");
const clubs = (r) => r.q[1].filter((x) => x[5] !== "WC").map((x) => x[1]);
const mixed = runs[2].filter((r) => clubs(r).length === 4).length;
line(
  `В банке ${db.links.length} заданий и ${new Set(db.links.map((r) => r[0])).size} целей. В серии 5+0 — ${100 - mixed}, 4+1 — ${mixed}. Нарушений ограничения на сборную во всём банке — ${over}. Разных клубов в серии — ${new Set(runs[2].flatMap(clubs)).size}. Количество клубов на пятёрку и частота — ${summary(runs[2].map((r) => new Set(clubs(r)).size))}. Пересечение проверено в пределах графа известных выходов на поле.`,
);
line(
  "Дополнительная проверка Link на каждом уровне. По 1 000 показов с начальным состоянием генератора 311, 312 и 313. Проверены повторы цели подряд и повтор задания среди последних 30 показов.",
);
table(
  [
    "Уровень",
    "5 + 0",
    "4 + 1",
    "Повторов цели подряд",
    "Повторов задания за 30 показов",
  ],
  ["Лёгкий", "Средний", "Эксперт"].map((label, d) => {
    const history = {},
      random = randomSource(311 + d);
    let mixed = 0;
    const recent = [];
    for (let i = 0; i < 1000; i++) {
      const r = nextRound(db, history, 2, d, 1, random);
      mixed += Number(clubs(r).length === 4);
      assert(!recent.some((x) => x.key === r.key));
      assert.notEqual(recent[0]?.topic, r.topic);
      recent.unshift(r);
      if (recent.length > 30) recent.pop();
    }
    assert(mixed >= 175 && mixed <= 225);
    return [label, 1000 - mixed, mixed, 0, 0];
  }),
);
for (const r of [
  generate(db, 2, 0, 0),
  ...runs[2].filter((r) => clubs(r).length === 5).slice(0, 3),
  runs[2].find((r) => clubs(r).length === 4),
]) {
  line(`### [${name(r.q[0])}](${url(r)})`);
  table(
    ["Партнёр", "Команда", "Матч", "Соперник", "Источник"],
    r.q[1].map(([p, c, date, opp, ref, comp]) => [
      name(p),
      c + (comp === "WC" ? " (сборная)" : ""),
      date,
      opp,
      comp === "WC"
        ? "[ЧМ " + ref + "](https://github.com/jfjelstul/worldcup)"
        : ref.startsWith("UEL")
          ? "[ЛЕ](https://en.wikipedia.org/wiki/2009%E2%80%9310_UEFA_Europa_League_knockout_phase)"
          : "[Протокол " +
            ref +
            "](https://www.transfermarkt.com/spielbericht/index/spielbericht/" +
            ref +
            ")",
    ]),
  );
}
line("## Реальные изображения");
const pool = Object.values(db.players);
const coaches = [...new Set([...pairs[1]].map((x) => x[1]))];
const shownClubs = [
  ...new Set([
    ...paths.flatMap((x) => x.slice(1).map(club)),
    ...db.links.flatMap((q) =>
      q[1].filter((x) => x[5] !== "WC").map((x) => x[1]),
    ),
    ...db.fixtures
      .filter((x) => !["WC", "Euro"].includes(x[6]))
      .flatMap((x) => x[1].split(" vs ")),
    ...pairs.flat().map((x) => x[2].split(/ \d/)[0]),
  ]),
];
table(
  ["Объекты", "С настоящим файлом", "Всего"],
  [
    ["Футболисты в поиске", pool],
    ["Тренеры в парах", coaches],
    ["Клубы в справочнике", db.clubs],
    ["Клубы в цепочках, матчах и связях", shownClubs],
  ].map(([k, a]) => [k, a.filter((x) => images[x]).length, a.length]),
);
line(
  "Здесь учтены только локальные файлы с подтверждённым источником. Клубная графика включает словесные знаки, исторические версии (в том числе Real Madrid и Arsenal) и упрощённые изображения (Paris Saint-Germain). Заглушки в числителе отсутствуют. [Авторы и лицензии](https://yagomodril2004-art.github.io/ballknowledge/credits.html).",
);
if (process.argv.includes("--write")) {
  writeFileSync("REPORT.md", output.join("\n"));
  writeFileSync("data/audit.json", JSON.stringify(detail, null, 1));
}
console.log(report, used.size, "criteria used", mixed, "mixed Link rounds");

import { paths } from "./catalog.js";
import { club } from "./engine.js";
const letters =
  "а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я".split(
    " ",
  );
const latin =
  "a b v g d e e zh z i i k l m n o p r s t u f h ts ch sh sh _ y _ e yu ya".split(
    " ",
  );
export function norm(s) {
  return s
    .toLowerCase()
    .replace(/[а-яё]/g, (x) => latin[letters.indexOf(x)])
    .normalize("NFD")
    .replace(/ł/g, "l")
    .replace(/ø/g, "o")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]/g, "");
}
const aliases = {
  "Manchester United": "мю манчестер юнайтед man utd manu",
  "Manchester City": "мс манчестер сити",
  "Paris Saint-Germain": "псж пари сен жермен psg",
  "Real Madrid": "реал мадрид",
  Barcelona: "барселона барса barca",
  "Inter Milan": "интер интернационале",
  "AC Milan": "милан",
  "Atlético Madrid": "атлетико мадрид",
  "Bayern Munich": "бавария",
  Chelsea: "челси",
  Liverpool: "ливерпуль",
  Juventus: "ювентус юве",
  Arsenal: "арсенал",
  "Borussia Dortmund": "боруссия дортмунд",
  "Tottenham Hotspur": "тоттенхэм шпоры",
  "Sporting CP": "спортинг",
  Benfica: "бенфика",
  Monaco: "монако",
  Sevilla: "севилья",
  "Newcastle United": "ньюкасл",
  "Ricardo Quaresma": "куарежма куарешма рикарду куарежма",
  "Cristiano Ronaldo": "криштиану роналду кр7 cr7",
  Ronaldo: "роналдо зубастик r9",
  "Lionel Messi": "лео месси лионель месси",
  "Kylian Mbappé": "килиан мбаппе",
  "James Rodríguez": "хамес родригес",
  "Robin van Persie": "робин ван перси",
  "Mario Götze": "марио гётце гетце",
  "Tim Cahill": "тим кэхилл кейхилл",
  "Benjamin Pavard": "бенжамен павар",
  "Dennis Bergkamp": "деннис бергкамп",
  "Zinedine Zidane": "зинедин зидан",
  Ronaldinho: "роналдиньо",
  "David Beckham": "дэвид бекхэм",
  "Mohamed Salah": "мохаммед салах",
  "Thierry Henry": "тьерри анри",
  "Miroslav Klose": "мирослав клозе",
  Neymar: "неймар",
  Pelé: "пеле",
};
const phon = (s) =>
  norm(s)
    .replace(/sch|sh|ch/g, "s")
    .replace(/ph/g, "f")
    .replace(/kh/g, "h")
    .replace(/[cq]/g, "k")
    .replace(/w/g, "v")
    .replace(/y/g, "i")
    .replace(/(.)\1+/g, "$1")
    .replace(/[aeiou]/g, "");
export function index(db, isClub) {
  const canonical = [...new Set(paths.flatMap((x) => x.slice(1).map(club)))];
  const data = isClub
    ? Object.fromEntries(
        [
          ...canonical,
          ...Object.keys(db.clubs).filter(
            (x) =>
              !canonical.some(
                (c) => norm(x.replace(/^FC | FC$/g, "")) === norm(c),
              ),
          ),
        ].map((x) => [x, x]),
      )
    : db.players;
  const rows = Object.entries(data).map(([id, name]) => {
    const extra =
      (aliases[name] || "") + " " + (isClub ? db.clubs[name] || "" : "");
    return {
      id,
      name,
      key: norm(name),
      alt: norm(extra),
      sound: phon(name + " " + extra),
    };
  });
  return (query) => {
    const k = norm(query),
      p = phon(query);
    if (!k) return [];
    return rows
      .map((r) => [
        r,
        r.key === k
          ? 0
          : r.key.startsWith(k)
            ? 1
            : r.key.includes(k) || r.alt.includes(k)
              ? 2
              : p.length >= 3 && r.sound.includes(p)
                ? 3
                : k.length >= 5 &&
                    Array.from(k, (_, i) => i).some((i) =>
                      r.key.includes(k.slice(0, i) + k.slice(i + 1)),
                    )
                  ? 4
                  : 5,
      ])
      .filter((x) => x[1] < 5)
      .sort((a, b) => a[1] - b[1] || a[0].name.length - b[0].name.length)
      .slice(0, 20)
      .map((x) => x[0]);
  };
}

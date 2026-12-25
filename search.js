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
  Rivaldo: "ривалдо ривалду",
  Kaká: "кака",
  "Ousmane Dembélé": "усман дембеле дембэле",
  "Fabio Cannavaro": "фабио каннаваро канаваро",
  "Luís Figo": "луиш фигу луис фиго",
  "Andriy Shevchenko": "андрей шевченко шева",
  "Joshua Zirkzee": "джошуа зиркзе зиркзее",
  "Désiré Doué": "дезире дуэ дуе",
  "João Neves": "жуан невеш",
  "Michael Olise": "майкл олисе олизе",
  "Nico Williams": "нико уильямс вильямс",
  "Cole Palmer": "коул палмер пальмер",
  Vitinha: "витинья",
  "Lionel Messi": "лео месси лионель месси",
  "James Rodríguez": "хамес родригес",
  "Robin van Persie": "робин ван перси",
  "Mario Götze": "марио гётце гетце",
  "Tim Cahill": "тим кэхилл кейхилл",
  "Benjamin Pavard": "бенжамен павар",
  "Dennis Bergkamp": "деннис бергкамп",
  "Zinedine Zidane": "зинедин зидан",
  "Thierry Henry": "тьерри анри",
  "Miroslav Klose": "мирослав клозе",
  Neymar: "неймар",
  "Erling Haaland": "эрлинг холанд халанд хааланд холланн",
  "Luka Modrić": "лука модрич",
  "Kylian Mbappé": "килиан мбаппе мбапе",
  "Mohamed Salah": "мо саллах мохамед салах",
  "Luis Suárez": "луис суарес",
  "Robert Lewandowski": "роберт левандовски левандовский",
  "Harry Kane": "гарри кейн кэйн",
  "Kevin De Bruyne": "кевин де брюйне дебрюйне дебрейне",
  "Jude Bellingham": "джуд беллингем беллингхэм",
  "Vinícius Júnior": "винисиус жуниор вини vini jr",
  "Karim Benzema": "карим бензема",
  "Zlatan Ibrahimović": "златан ибрагимович ибра",
  "Manuel Neuer": "мануэль нойер",
  "Ángel Di María": "анхель ди мария димария",
  "Sergio Agüero": "кун серхио агуэро",
  "Toni Kroos": "тони кроос",
  "Thomas Müller": "томас мюллер",
  "Antoine Griezmann": "антуан гризманн",
  "Eden Hazard": "эден азар",
  "Paul Pogba": "поль погба",
  "N'Golo Kanté": "нголо канте",
  "Sergio Ramos": "серхио рамос",
  "David Beckham": "дэвид бекхэм бэкхем бекхем",
  "Wayne Rooney": "уэйн руни",
  "Gianluigi Buffon": "джанлуиджи буффон",
  "Andrés Iniesta": "андрес иньеста",
  Xavi: "хави",
  "Phil Foden": "фил фоден",
  Rodri: "родри",
  "Lamine Yamal": "ламин ямаль",
  "Son Heung-min": "сон хын мин хён мин",
  "Sadio Mané": "садио мане",
  "Virgil van Dijk": "вирджил ван дейк",
  "Gareth Bale": "гарет бейл",
  "Thiago Silva": "тиаго силва",
  Ronaldinho: "роналдиньо роналдиньу",
  "Iker Casillas": "икер касильяс",
  "Andrea Pirlo": "андреа пирло",
  "Khvicha Kvaratskhelia": "хвича кварацхелия",
  "Lautaro Martínez": "лаутаро мартинес",
  "Mesut Özil": "месут озил",
  "Álvaro Morata": "альваро мората",
  "Bruno Fernandes": "бруну фернандеш бруно фернандес",
  "Martin Ødegaard": "мартин эде гор эдегор",
  "Bukayo Saka": "букайо сака",
  "Al Nassr": "аль наср ан наср аль нассер",
  "Al Hilal": "аль хиляль аль хилаль",
  "Al Ittihad": "аль иттихад",
  "Al Ahli": "аль ахли",
  "Inter Miami": "интер майами",
  "LA Galaxy": "лос анджелес гэлакси",
  "New York Red Bulls": "нью йорк ред буллз",
  Ajax: "аякс",
  PSV: "псв",
  Porto: "порту",
  Roma: "рома",
  Napoli: "наполи",
  Galatasaray: "галатасарай",
  Fenerbahçe: "фенербахче",
  Beşiktaş: "бешикташ",
  "Bayer Leverkusen": "байер леверкузен",
  Lyon: "лион",
  Marseille: "марсель",
  "Club Brugge": "брюгге",
  Anderlecht: "андерлехт",
  Everton: "эвертон",
  Wolfsburg: "вольфсбург",
  Nice: "ницца",
  "Real Sociedad": "реал сосьедад",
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
// The catalogue order is an editorial popularity ranking, independent of the puzzle.
export function index(db, isClub) {
  const entries = isClub
    ? db.clubs.map((n) => [n, n])
    : Object.entries(db.players);
  const rows = entries.map(([id, name], priority) => {
    const variants = [name, aliases[name] || ""];
    const words = variants
      .flatMap((s) => [s, ...s.split(/[\s-]+/)])
      .map(norm)
      .filter(Boolean);
    return {
      id,
      name,
      priority,
      key: norm(name),
      words,
      sounds: words.map(phon),
    };
  });
  return (query) => {
    const k = norm(query);
    if (!k) return [];
    const prefix = rows.filter((r) => r.words.some((w) => w.startsWith(k)));
    // A full canonical name wins. First name, last name and alias prefixes share priority.
    if (prefix.length)
      return prefix
        .sort(
          (a, b) =>
            Number(b.key === k) - Number(a.key === k) ||
            a.priority - b.priority,
        )
        .slice(0, 8);
    if (k.length < 3) return [];
    const inside = rows.filter((r) => r.words.some((w) => w.includes(k)));
    if (inside.length) return inside.slice(0, 8);
    const sound = phon(k);
    if (k.length < 4) return [];
    return rows
      .filter(
        (r) =>
          (sound.length >= 3 && r.sounds.some((s) => s.startsWith(sound))) ||
          r.words.some((w) => nearPrefix(k, w)),
      )
      .slice(0, 5);
  };
}
function nearPrefix(query, word) {
  if (word.length < query.length - 1) return false;
  let i = 0;
  while (i < query.length && query[i] === word[i]) i++;
  return (
    word.slice(i + 1).startsWith(query.slice(i + 1)) ||
    word.slice(i).startsWith(query.slice(i + 1)) ||
    word.slice(i + 1).startsWith(query.slice(i))
  );
}

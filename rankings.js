// Reserved IDs above the legacy 32-bit random seed range keep previous challenges intact.
export const firstCoach = 5000000000;
export const coachRankings = [
  [
    "Real Madrid",
    "2021/22–2024/25",
    0,
    [
      ["P-05174", 138, "🇺🇾"],
      ["P-06446", 131, "🇧🇷"],
      ["P-29491", 128, "🇭🇷"],
      ["P-92812", 124, "🇧🇷"],
      ["P-80996", 113, "🇫🇷"],
      ["P-97275", 113, "🇪🇸"],
      ["P-09658", 101, "🇧🇪"],
      ["P-51201", 95, "🇩🇪"],
      ["P-54517", 92, "🇫🇷"],
      ["P-39356", 91, "🇩🇪"],
    ],
    "Carlo Ancelotti",
    "La Liga",
  ],
  [
    "Manchester City",
    "2021/22–2022/23",
    0,
    [
      ["P-89248", 72, "🇧🇷"],
      ["P-34205", 69, "🇵🇹"],
      ["P-62341", 69, "🇪🇸"],
      ["P-48955", 62, "🇧🇪"],
      ["P-10501", 60, "🏴󠁧󠁢󠁥󠁮󠁧󠁿"],
      ["P-91590", 58, "🇩🇿"],
      ["P-08896", 58, "🇩🇪"],
      ["P-10712", 55, "🇵🇹"],
      ["P-21153", 54, "🏴󠁧󠁢󠁥󠁮󠁧󠁿"],
      ["P-16736", 53, "🇵🇹"],
    ],
    "Pep Guardiola",
    "Premier League",
  ],
];

export function question([side, period, metric, , manager, league], en) {
  if (manager)
    return en
      ? `Who made the most ${league} appearances for ${side} under ${manager} (${period})?`
      : `Кто сыграл больше всего матчей за ${side} под руководством ${manager} в ${league} (${period})?`;
  const scope = side === "★" ? "" : (en ? " for " : " за ") + side;
  const competition = {
    WC: ["на чемпионате мира", "at the World Cup"],
    UCL: ["в Лиге чемпионов УЕФА", "in the UEFA Champions League"],
    PL: ["в АПЛ", "in the Premier League"],
    Liga: ["в Ла Лиге", "in La Liga"],
  }[league];
  const note =
    metric === 3
      ? en
        ? " · Transfermarkt assists"
        : " · ассисты по Transfermarkt"
      : "";
  return (
    (en
      ? `Who ${["made the most appearances", "made the most starts", "scored the most goals", "provided the most assists"][metric]}${scope} ${competition[1]} (${period})?`
      : `Кто ${["сыграл больше всего матчей", "чаще всего выходил в старте", "забил больше всего голов", "отдал больше всего голевых передач"][metric]}${scope} ${competition[0]} (${period})?`) +
    note
  );
}

export function flagCode(flag) {
  if (flag.startsWith("gb-")) return flag;
  if (flag.startsWith("🏴")) return "gb-eng";
  return Array.from(flag, (letter) =>
    String.fromCharCode(letter.codePointAt(0) - 127462 + 97),
  ).join("");
}

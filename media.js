import media from "./assets.json" with { type: "json" };
import portraits from "./portraits.json" with { type: "json" };
const countries = {
  "Saudi Arabia": "Саудовская Аравия",
  "United States": "США",
  "South Korea": "Южная Корея",
  "Ivory Coast": "Кот-д’Ивуар",
  England: "Англия",
  Switzerland: "Швейцария",
  Netherlands: "Нидерланды",
  Spain: "Испания",
  France: "Франция",
  Portugal: "Португалия",
  Germany: "Германия",
  Belgium: "Бельгия",
  Italy: "Италия",
  Ukraine: "Украина",
  Denmark: "Дания",
  Slovakia: "Словакия",
  Croatia: "Хорватия",
  Brazil: "Бразилия",
  Argentina: "Аргентина",
  Colombia: "Колумбия",
  Uruguay: "Уругвай",
  Australia: "Австралия",
  Poland: "Польша",
  Serbia: "Сербия",
  Morocco: "Марокко",
  Egypt: "Египет",
  Senegal: "Сенегал",
  Japan: "Япония",
  Wales: "Уэльс",
  Ghana: "Гана",
  Mexico: "Мексика",
  Cameroon: "Камерун",
  Ecuador: "Эквадор",
  Chile: "Чили",
  Austria: "Австрия",
  Sweden: "Швеция",
  "Costa Rica": "Коста-Рика",
  Nigeria: "Нигерия",
  Turkey: "Турция",
  Peru: "Перу",
  Algeria: "Алжир",
  Canada: "Канада",
  Norway: "Норвегия",
  Tunisia: "Тунис",
  Russia: "Россия",
  Iran: "Иран",
  Scotland: "Шотландия",
};
export function pictures(db, esc, en) {
  function image(name, club = false) {
    const id = media[name];
    const frame = !club && portraits[id];
    const crop = frame
      ? ` class="portrait" style="width:${frame[0]}%;left:${frame[1]}%;top:${frame[2]}%"`
      : "";
    return `<i class="${club ? "badge" : "avatar"}" aria-hidden="true">${id ? `<img${crop} alt="" loading="lazy" decoding="async" width="48" height="48" src="./media/${id}.webp">` : ""}</i>`;
  }
  const person = (name) => image(name) + esc(name);
  const pattern = new RegExp(
    "(?<![\\p{L}])(" +
      [...db.clubs]
        .sort((a, b) => b.length - a.length)
        .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|") +
      ")(?![\\p{L}])",
    "gu",
  );
  const teams = (text) =>
    esc(localize(text)).replace(pattern, (name) => image(name, true) + name);
  function localize(text) {
    if (en) return text;
    return text
      .replace(/\bWC (?=\d{4})/g, "ЧМ ")
      .replace(/\bEURO (?=\d{4})/g, "Евро ")
      .replace(/\bUCL (?=\d{4})/g, "ЛЧ ")
      .replace(
        new RegExp(Object.keys(countries).join("|"), "g"),
        (x) => countries[x] || x,
      );
  }
  return { person, teams };
}

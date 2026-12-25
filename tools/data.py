"""Compile the offline quiz. Run with the Fjelstul World Cup CSV directory."""

import csv, json, sys, random
from pathlib import Path
from collections import defaultdict
from itertools import combinations
from banks import connections, link_bank


def read(n):
    return json.loads(Path("data/" + n + ".json").read_text())


def lines(n):
    for line in Path("data/" + n + ".txt").read_text().splitlines():
        if line and not line.startswith("#"):
            yield line.split("|")


def rows(n):
    with (Path(sys.argv[1]) / (n + ".csv")).open() as f:
        for x in csv.DictReader(f):
            if (
                "Men's" in x["tournament_name"]
                and "1998" <= x["match_date"][:4] <= "2022"
            ):
                yield x


rng = random.Random(310)
legacy = read("legacy-ids")
tiers = {
    n: int(x)
    for x, n in (
        s.split("|") for s in Path("tools/roster.txt").read_text().splitlines()
    )
}
with (Path(sys.argv[1]) / "players.csv").open() as f:
    for x in csv.DictReader(f):
        name = (
            x["given_name"].replace("not applicable", "") + " " + x["family_name"]
        ).strip()
        if (
            name in tiers
            and name not in legacy
            and name
            not in ("Fernando", "Gabi", "Dante", "Emerson Palmieri", "Éder", "Jorginho")
            and x["female"] == "0"
        ):
            legacy[name] = x["player_id"]
ids = {n: legacy.get(n, "club-" + n) for n in tiers}
players = {v: k for k, v in ids.items()}
assert len(players) == len(tiers)
levels = {ids[n]: v for n, v in tiers.items()}
tm = read("club-facts")
clubs = Path("tools/clubs.txt").read_text().strip().split("|")
flags = {
    r["alpha_3"]: r["alpha_2"]
    for r in json.load(open("/usr/share/iso-codes/json/iso_3166-1.json"))["3166-1"]
}


def flag(c):
    if c in ["ENG", "WAL", "SCO"]:
        return {"ENG": "gb-eng", "WAL": "gb-wls", "SCO": "gb-sct"}[c]
    code = flags.get(c, c)
    assert len(code) == 2, code
    return "".join(chr(127397 + ord(x)) for x in code)


country = {}
matches = {x["match_id"]: x for x in rows("matches")}
xi = defaultdict(list)
shirt = defaultdict(dict)
for x in rows("player_appearances"):
    p = x["player_id"]
    country[p] = x["team_code"]
    year = x["match_date"][:4]
    if x["starter"] == "1":
        xi[x["match_id"], x["team_name"]].append([p, x["position_code"]])
    if p in players:
        shirt[year, x["shirt_number"]][p] = year + " · " + x["team_name"]
for n, c in read("flags").items():
    if n in ids:
        country[ids[n]] = c
rank = []
for slug, topic, period, ru, en, ref, *selection in lines("tens"):
    entries = []
    for item in selection:
        player, _, value = item.partition(":")
        pid = ids[player]
        assert pid in country, (player, slug)
        entries.append([pid, value, flag(country[pid])])
    assert len(set(row[0] for row in entries)) == len(entries) == 10, slug
    rank.append([slug, period, "list", entries, None, topic, [ru, en], ref])

fixtures = read("fixtures")
for row in fixtures:
    for item in row[4]:
        item[0] = ids[item[0]]
stories = {k: note for k, *note in lines("world")}
national = defaultdict(dict)
for (mid, side), squad in xi.items():
    m = matches[mid]
    for (a, _), (b, _) in combinations(squad, 2):
        evidence = [
            side,
            m["match_date"],
            m["match_name"].replace(side, "").replace(" vs ", "").strip(),
            mid,
            "WC",
        ]
        national[a][b] = national[b][a] = evidence
    key = next(
        (
            k
            for k in stories
            if k[:10] == m["match_date"] and k[11:] in m["match_name"].split(" vs ")
        ),
        None,
    )
    chosen = [[p, pos] for p, pos in squad if p in players]
    if key and len(chosen) >= 5:
        fixtures.append(
            [
                side,
                m["match_name"],
                m["match_date"],
                m["stage_name"],
                chosen,
                m["score"],
                "WC",
                stories[key],
                mid,
            ]
        )
pitch = [
    x
    for x in fixtures
    if len(x[4]) == 11 and all(p not in ("", "MF", "DF", "FW") for _, p in x[4])
]
criteria = []


def add(f, d, ru, en, ref, members):
    assert len(members) >= 4, (f, ru)
    criteria.append(
        dict(family=f, difficulty=int(d), label=[ru, en], source=ref, proof=members)
    )


for f, d, ru, en, ref, *facts in lines("criteria"):
    add(
        f,
        d,
        ru,
        en,
        "https://en.wikipedia.org/wiki/" + ref,
        {ids[k]: v for k, v in (s.split(":") for s in facts)},
    )
for year in ("2010", "2014", "2018", "2022"):
    for no in ("7", "10", "9"):
        members = shirt[year, no]
        if len(members) >= 6:
            add(
                "SHIRT_NUMBER",
                3,
                "Играли под №" + no + " на ЧМ " + year,
                "Wore No. " + no + " at the " + year + " World Cup",
                "WC-" + year,
                members,
            )
for year, team in [
    ("2002", "Brazil"),
    ("2006", "Italy"),
    ("2010", "Spain"),
    ("2014", "Germany"),
    ("2018", "France"),
    ("2022", "Argentina"),
]:
    proof = {
        p: team + " · " + year
        for (mid, side), squad in xi.items()
        if side == team and matches[mid]["match_date"].startswith(year)
        for p, _ in squad
        if p in players
    }
    add(
        "NATIONAL_TEAM",
        1,
        "Выиграли ЧМ " + year + " и выходили в старте на турнире",
        "Won the " + year + " World Cup and started a match at that tournament",
        "WC-" + year,
        proof,
    )
for side, match, date, stage, team, score, comp, why, ref in fixtures:
    if len(team) >= 8 and date in {
        "2019-05-07",
        "2017-03-08",
        "2019-05-08",
        "2022-05-04",
        "2024-07-14",
        "2010-11-29",
        "2016-05-02",
        "2014-07-08",
        "2022-12-18",
        "2023-03-05",
        "2019-06-01",
        "2021-07-11",
        "2020-08-14",
        "2017-04-23",
    }:
        add(
            "HISTORIC_MATCH",
            2,
            f"В старте {side} · {match} · {date} · {score}",
            f"Started for {side} · {match} · {date} · {score}",
            ref,
            {p: date for p, _ in team},
        )
for key, family, d, ru, en in [
    (
        "double",
        "INDIVIDUAL_AWARD",
        1,
        "«Золотой мяч» и победа на ЧМ или Евро (1998–2025)",
        "Ballon d’Or and World Cup or EURO winners (1998–2025)",
    ),
    (
        "ballon-cl",
        "INDIVIDUAL_AWARD",
        1,
        "Получали «Золотой мяч» и выигрывали Лигу чемпионов (2000–2025)",
        "Won both the Ballon d’Or and Champions League (2000–2025)",
    ),
    (
        "world-podium",
        "INDIVIDUAL_AWARD",
        2,
        "В тройке лучших игроков ЧМ (2010–2022)",
        "Top three in the World Cup Golden Ball vote (2010–2022)",
    ),
    (
        "ucl-mvp",
        "INDIVIDUAL_AWARD",
        2,
        "Лучшие игроки финалов ЛЧ по версии УЕФА (2016–2025)",
        "UEFA Champions League final players of the match (2016–2025)",
    ),
    (
        "pl-award",
        "INDIVIDUAL_AWARD",
        1,
        "Лучшие игроки сезона АПЛ (2014/15–2025/26)",
        "Premier League Players of the Season (2014/15–2025/26)",
    ),
    (
        "cl-keepers",
        "TEAM_ACHIEVEMENT",
        1,
        "Вратари победителей в финалах ЛЧ (2012–2025)",
        "Winning starting goalkeepers in Champions League finals (2012–2025)",
    ),
    (
        "captains",
        "SPECIAL_FACT",
        2,
        "Начали финал ЛЧ с капитанской повязкой и победили (2014–2025)",
        "Captained the winners at kick-off in a Champions League final (2014–2025)",
    ),
    (
        "shirt",
        "SHIRT_NUMBER",
        2,
        "Носили №9 в Chelsea (с лета 2007 по декабрь 2025)",
        "Wore No. 9 for Chelsea (summer 2007 to December 2025)",
    ),
    (
        "paris",
        "HISTORIC_MATCH",
        2,
        "Полевые игроки в старте Paris Saint-Germain в финалах ЛЧ и 2025, и 2026 года",
        "Paris Saint-Germain outfield starters in both the 2025 and 2026 UCL finals",
    ),
    (
        "chelsea",
        "HISTORIC_MATCH",
        2,
        "Полевые игроки в старте Chelsea в финале клубного ЧМ-2025",
        "Chelsea outfield starters in the 2025 Club World Cup final",
    ),
    (
        "team2025/26",
        "INDIVIDUAL_AWARD",
        3,
        "Полевые игроки символической сборной УЕФА по итогам ЛЧ 2025/26",
        "Outfield players in UEFA’s 2025/26 Champions League Team of the Season",
    ),
]:
    row = next(x for x in rank if x[0] == key)
    add(
        family,
        d,
        ru,
        en,
        "https://en.wikipedia.org/wiki/" + row[7],
        {pid: value or row[1] for pid, value, _ in row[3]},
    )
boards = connections(criteria, levels, rng, limit=1800)
# Treat the ISO-2 overrides and ISO-3 match records as the same national team.
nationality = {p: flags.get(c, c) for p, c in country.items()}
links = link_bank(tm, national, ids, tiers, nationality, random.Random(420))
data = dict(
    players=players,
    levels=levels,
    rank=rank,
    clubs=clubs,
    pitch=pitch,
    fixtures=fixtures,
    criteria=criteria,
    boards=boards,
    links=links,
)
print({k: len(v) for k, v in data.items()})
Path("public/db.json").write_text(
    json.dumps(data, ensure_ascii=False, separators=(",", ":"))
)

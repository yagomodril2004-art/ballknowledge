"""Compile the offline quiz. Run with the Fjelstul World Cup CSV directory."""

import csv, json, sys, random, subprocess
from pathlib import Path
from collections import Counter, defaultdict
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
stats = defaultdict(Counter)
shirt = defaultdict(dict)
goals = []
for x in rows("player_appearances"):
    p = x["player_id"]
    country[p] = x["team_code"]
    year = x["match_date"][:4]
    if x["starter"] == "1":
        xi[x["match_id"], x["team_name"]].append([p, x["position_code"]])
    if p in players:
        shirt[year, x["shirt_number"]][p] = year + " · " + x["team_name"]
    for start in ["1998", "2002", "2010", "2014"]:
        if year >= start:
            stats[start, 0][p] += 1
            if x["starter"] == "1":
                stats[start, 1][p] += 1
for n, c in read("flags").items():
    if n in ids:
        country[ids[n]] = c
for x in rows("goals"):
    p = x["player_id"]
    if x["goal_id"] in ["G-1939", "G-2840", "G-2884", "G-2972", "G-3004", "G-3276"]:
        goals.append(x)
    for start in ["1998", "2002", "2010", "2014"]:
        if x["own_goal"] == "0" and x["match_date"][:4] >= start:
            stats[start, 2][p] += 1
rank = []
for (start, i), vals in sorted(stats.items()):
    top = sorted(vals, key=lambda p: (-vals[p], players.get(p, "")))
    if all(p in players for p in top[:10]) and vals[top[9]] != vals[top[10]]:
        rank.append(
            [
                "★",
                start + "–2022",
                i,
                [[p, vals[p], flag(country[p])] for p in top[:10]],
                None,
                "WC",
            ]
        )


def ranking(team, period, metric, values, comp):
    rows = []
    for n, v, *_ in values:
        assert n in ids and ids[n] in country, n
        rows.append([ids[n], v, flag(country[ids[n]])])
    rank.append(
        [
            team,
            period,
            [2, 3, 0][metric],
            sorted(rows, key=lambda x: (-x[1], players[x[0]])),
            None,
            comp,
        ]
    )


for c, i, values in read("rankings"):
    if c == "ES1" and i == 2:
        continue
    ranking(
        "★" if c in ["GB1", "ES1"] else c,
        "2012/13–2023/24",
        i,
        values,
        "Liga" if c in ["Real Madrid", "Barcelona", "ES1", "Atlético Madrid"] else "PL",
    )
for c, y, z, i, values in tm["rank"]:
    if c == "CL":
        ranking("★", f"{y}/{str(y + 1)[-2:]}–{z - 1}/{str(z)[-2:]}", i, values, "UCL")
print("rank", len(rank))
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
clips = []
for i, x in enumerate(goals):
    m = matches[x["match_id"]]
    note = [
        ["Дальний пас и контроль мяча в штрафной", "A long pass controlled in the box"],
        ["Удар головой в прыжке", "Flying header"],
        ["Удар с лёта от перекладины", "Volley off the crossbar"],
        ["Приём грудью и удар с разворота", "Chest control and a turning volley"],
        ["Победный гол в дополнительное время", "Extra-time winner"],
        ["Удар внешней стороной стопы", "Outside-of-the-foot strike"],
    ][i]
    clips.append(
        [
            x["player_id"],
            m["match_name"],
            m["match_date"],
            m["score"],
            x["minute_label"],
            "WC",
            note,
            m["stage_name"],
        ]
    )
for n, date, minute, *why in lines("goals"):
    if date in ["2012-05-13", "2011-02-12"]:
        title, score = (
            ("Manchester City vs Queens Park Rangers", "3–2")
            if date.startswith("2012")
            else ("Manchester United vs Manchester City", "2–1")
        )
        comp, stage = "PL", "league"
    else:
        _, title, _, stage, _, score, comp, *_ = next(
            x for x in fixtures if x[2] == date
        )
    clips.append([ids[n], title, date, score, minute, comp, why, stage])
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
boards = connections(criteria, levels, rng)
links = link_bank(tm, national, ids, tiers, country, rng)
data = dict(
    cross=json.loads(subprocess.check_output(["node", "tools/cross.js"])),
    players=players,
    levels=levels,
    rank=rank,
    clubs=clubs,
    pitch=pitch,
    fixtures=fixtures,
    criteria=criteria,
    boards=boards,
    links=links,
    clips=clips,
)
print({k: len(v) for k, v in data.items()})
Path("public/db.json").write_text(
    json.dumps(data, ensure_ascii=False, separators=(",", ":"))
)

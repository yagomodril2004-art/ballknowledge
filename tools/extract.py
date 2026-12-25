"""Extract senior match evidence and full-competition rankings from the pinned CSV snapshot."""

from pathlib import Path
import csv, json, sys
from collections import Counter, defaultdict
from itertools import combinations

root = Path(sys.argv[1])


def read(name):
    with (root / (name + ".csv")).open() as f:
        yield from csv.DictReader(f)


players = {v: k for k, v in json.load(open("data/tm-ids.json")).items()}
teams = dict(
    zip(
        "418 281 27 131 631 985 31 13 506 583 11 148 16 46 12 1003 5 6195 162 29 610 720 368 141 23826 294 1041 336 15 2282 621 543 150 681 383 36 33 379 244 82 1082 430 405 398 79 1049 58 180 1237 114 762 1050 931 273 417 24 1084 1038 1075 234 714 800 86 252 1184 984 703 399".split(),
        "Real Madrid|Manchester City|Bayern Munich|Barcelona|Chelsea|Manchester United|Liverpool|Atlético Madrid|Juventus|Paris Saint-Germain|Arsenal|Tottenham Hotspur|Borussia Dortmund|Inter Milan|Roma|Leicester City|AC Milan|Napoli|Monaco|Everton|Ajax|Porto|Sevilla|Galatasaray|RB Leipzig|Benfica|Lyon|Sporting CP|Bayer Leverkusen|Club Brugge|Athletic Bilbao|Wolverhampton Wanderers|Real Betis|Real Sociedad|PSV|Fenerbahçe|Schalke 04|West Ham United|Marseille|Wolfsburg|Lille|Fiorentina|Aston Villa|Lazio|Stuttgart|Valencia|Anderlecht|Southampton|Brighton|Beşiktaş|Newcastle United|Villarreal|Fulham|Rennes|Nice|Eintracht Frankfurt|Málaga|Sampdoria|Braga|Feyenoord|Espanyol|Atalanta|Werder Bremen|Genoa|Genk|West Bromwich Albion|Nottingham Forest|Leeds United".split(
            "|"
        ),
        strict=True,
    )
)
games = {g["game_id"]: g for g in read("games")}
seasons = Counter((g["competition_id"], int(g["season"])) for g in games.values())
appear = defaultdict(set)
rates = defaultdict(Counter)
coaches = defaultdict(set)
byclub = defaultdict(set)
for x in read("appearances"):
    p, c, g = x["player_id"], x["player_club_id"], x["game_id"]
    if g not in games or int(x["minutes_played"]) < 1:
        continue
    info = games[g]
    side = "home" if info["home_club_id"] == c else "away"
    assert info[side + "_club_id"] == c
    coach = info[side + "_club_manager_name"]
    appear[g, c].add(p)
    if c in teams and p in players:
        byclub[players[p]].add(teams[c])
        if coach:
            coaches[players[p]].add(coach)
    comp = info["competition_id"]
    if comp in ("GB1", "ES1", "CL") and int(info["season"]) < 2024:
        for i, k in enumerate(["goals", "assists", "minutes_played"]):
            rates[comp, int(info["season"]), i][p] += int(x[k])
countries = {x["player_id"]: x["country_of_citizenship"] for x in read("players")}
ranks = []
for comp, size in [("GB1", 380), ("ES1", 380), ("CL", 125)]:
    print(comp, [seasons[comp, y] for y in range(2012, 2024)])
    for start, end in [
        (2012, 2024),
        (2014, 2024),
        (2017, 2024),
        (2019, 2024),
        (2012, 2017),
        (2015, 2020),
        (2021, 2024),
        (2023, 2024),
    ]:
        if any(
            seasons[comp, y] != (119 if comp == "CL" and y == 2019 else size)
            for y in range(start, end)
        ):
            continue
        for metric in (0, 1):
            values = sum((rates[comp, y, metric] for y in range(start, end)), Counter())
            top = sorted(values, key=lambda p: (-values[p], players.get(p, "")))
            if (
                any(p not in players for p in top[:10])
                or values[top[9]] == values[top[10]]
            ):
                continue
            ranks.append(
                [
                    comp,
                    start,
                    end,
                    metric,
                    [[players[p], values[p], countries[p]] for p in top[:10]],
                ]
            )
            print(comp, start, end, metric, ",".join(players[p] for p in top[:10]))
xi = defaultdict(list)
for row in read("game_lineups"):
    g, c, p = row["game_id"], row["club_id"], row["player_id"]
    if row["type"] == "starting_lineup" and p in appear.get((g, c), ()):
        xi[g, c].append(p)
edges = defaultdict(set)
proof = {}
starters = {}
for (g, c), allids in appear.items():
    selected = sorted(set(players) & allids)
    for p in selected:
        edges[players[p]].update(players.get(o, "#" + o) for o in allids if o != p)
    if c not in teams:
        continue
    info = games[g]
    side = "away" if info["home_club_id"] == c else "home"
    lineup = xi[g, c]
    if len(set(lineup)) != 11:
        continue
    opponent = teams.get(info[side + "_club_id"], info[side + "_club_name"])
    names = sorted(players[p] for p in lineup if p in players)
    if len(names) >= 5 and info["competition_id"] in ["CL", "GB1", "ES1"]:
        starters[info["date"] + " " + teams[c]] = [
            names,
            g,
            info["round"],
            info["home_club_goals"],
            info["away_club_goals"],
            opponent,
        ]
    for a, b in combinations(names, 2):
        proof[a, b, teams[c]] = [
            a,
            b,
            teams[c],
            info["date"],
            opponent,
            g,
            info["competition_id"],
        ]
data = dict(
    links=sorted(proof.values()),
    edges={k: sorted(v) for k, v in edges.items()},
    coaches={k: sorted(v) for k, v in coaches.items()},
    clubs={k: sorted(v) for k, v in byclub.items()},
    rank=ranks,
)
Path("data/club-facts.json").write_text(
    json.dumps(data, ensure_ascii=False, separators=(",", ":"))
)
(root / "xi.json").write_text(json.dumps(starters, ensure_ascii=False))

# Domestic totals, including substitute appearances. Require all 12 completed seasons.
assert all(
    seasons[comp, y] == 380 for comp in ("GB1", "ES1") for y in range(2012, 2024)
)
spellings = {
    "Lukasz Fabianski": "Łukasz Fabiański",
    "Stefan Savic": "Stefan Savić",
    "Branislav Ivanovic": "Branislav Ivanović",
}
names = {x["player_id"]: x["name"] for x in read("players")}
clubs = {
    "418": "Real Madrid",
    "281": "Manchester City",
    "31": "Liverpool",
    "131": "Barcelona",
    "985": "Manchester United",
    "631": "Chelsea",
    "11": "Arsenal",
    "148": "Tottenham Hotspur",
    "13": "Atlético Madrid",
}
scope = defaultdict(Counter)
season = {x["game_id"]: int(x["season"]) for x in read("games")}
for x in read("appearances"):
    if x["competition_id"] not in ["GB1", "ES1"] or season[x["game_id"]] >= 2024:
        continue
    p = x["player_id"]
    for c in [x["competition_id"], clubs.get(x["player_club_id"])]:
        if not c:
            continue
        for i, key in enumerate(["goals", "assists", None]):
            scope[c, i][p] += int(x[key]) if key else 1
rows = []
for (c, i), s in sorted(scope.items()):
    top = s.most_common(11)
    if top[9][1] == top[10][1]:
        continue
    print(c, i, ",".join(names[p] for p, v in top[:10] if p not in players))
    rows.append(
        [
            c,
            i,
            [
                [players.get(p, spellings.get(names[p], names[p])), v]
                for p, v in top[:10]
            ],
        ]
    )
Path("data/rankings.json").write_text(json.dumps(rows, ensure_ascii=False))

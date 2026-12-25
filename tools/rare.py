"""Rebuild hand-picked, short-lived ties from the same raw CSVs as extract.py."""

from collections import defaultdict
from pathlib import Path
from itertools import combinations
import csv, json, sys


def read(name):
    with (Path(sys.argv[1]) / (name + ".csv")).open() as f:
        yield from csv.DictReader(f)


source = Path("data/rare-pairs.txt").read_text()
groups = []
for part in source.split("[coaches]")[1].split("[teammates]"):
    entries = [tuple(row.split("|")) for row in part.strip().splitlines()]
    assert len(entries) == len(set(entries))
    groups.append(entries)
assert len(groups) == 2
coaches = set(p[1] for p in groups[0])
players = {p for p, c in groups[0]} | {n for link in groups[1] for n in link}
extra = {
    "Joshua Zirkzee": "435648",
    "Laurent Koscielny": "76277",
    "Bacary Sagna": "26764",
    "Loris Karius": "85864",
    "Fábio Coentrão": "33648",
    "Emre Can": "119296",
    "Iago Aspas": "72047",
    "Sergio Reguilón": "282429",
    "Mikel Merino": "338424",
}
ids = json.loads(Path("data/tm-ids.json").read_text()) | extra
names = {ids[n]: n for n in players}
teams = dict(
    zip(
        "27 418 11 631 281 16 31 162 506 13 29 985 583 417 131 430 398 379 1039 12 762 4171 148 336 82 46 114 1003".split(),
        "Bayern Munich|Real Madrid|Arsenal|Chelsea|Manchester City|Borussia Dortmund|Liverpool|Monaco|Juventus|Atlético Madrid|Everton|Manchester United|Paris Saint-Germain|Nice|Barcelona|Fiorentina|Lazio|West Ham United|Queens Park Rangers|Roma|Newcastle United|Benevento|Tottenham Hotspur|Sporting CP|Wolfsburg|Inter Milan|Beşiktaş|Leicester City".split(
            "|"
        ),
        strict=True,
    )
)
games = {x["game_id"]: x for x in read("games")}
rosters = defaultdict(dict)
for x in read("appearances"):
    p = names.get(x["player_id"])
    if not p or int(x["minutes_played"]) < 1:
        continue
    rosters[x["game_id"], x["player_club_id"]][p] = int(x["minutes_played"])
sheets = set()
matches_with_lineups = set()
for x in read("game_lineups"):
    matches_with_lineups.add(x["game_id"])
    if x["player_id"] in names:
        sheets.add((x["game_id"], x["club_id"], names[x["player_id"]]))
cross = defaultdict(set)
evidence = defaultdict(list)
for (gid, club), squad in rosters.items():
    game = games[gid]
    side = "home" if game["home_club_id"] == club else "away"
    assert game[side + "_club_id"] == club
    coach = game[side + "_club_manager_name"].replace("Zinédine", "Zinedine")
    candidates = [(a, b) for a, b in combinations(sorted(squad), 2)]
    if coach in coaches:
        candidates.extend((p, coach) for p in squad)
    for p, q in candidates:
        cross[p].add(q)
        if q in squad:
            cross[q].add(p)
        if club not in teams:
            continue
        if gid in matches_with_lineups and not all(
            (gid, club, n) in sheets for n in (p, q) if n in squad
        ):
            continue
        minutes = squad[p] + squad.get(q, 0)
        if q in squad and minutes <= 90:
            continue
        evidence[p, q].append([minutes, game["date"], teams[club], gid])


def select(pair, coaching):
    a, b = pair
    available = evidence[pair if coaching else tuple(sorted(pair))]
    assert available, pair
    proof = max(available)
    if a == "Joshua Zirkzee" and coaching:
        proof = next(x for x in available if x[-1] == "3203574")
    _, date, team, gid = proof
    return [a, b, team + " " + date, gid]


result = dict(
    coaches=[select(p, True) for p in groups[0]],
    teammates=[select(p, False) for p in groups[1]],
    cross={n: sorted(cross[n]) for n in sorted(players)},
)
Path("data/rare.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=1) + "\n"
)

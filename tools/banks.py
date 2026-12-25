"""Finite, deterministic puzzle compilation. No runtime fallback to unverified rounds."""

from collections import Counter, defaultdict
from pathlib import Path


def connections(criteria, levels, rng, limit=1200):
    eligible = [set(row["proof"]) for row in criteria]
    choices = defaultdict(lambda: defaultdict(list))
    for i, c in enumerate(criteria):
        choices[c["difficulty"]][c["family"]].append(i)
    boards = []
    seen = set()
    # Stronger than unique cover: the only supported quadruples must be the four intended.
    for _ in range(250000):
        families = [rng.choice(list(choices[d])) for d in (1, 2, 2, 3)]
        if len(set(families)) != 4:
            continue
        # Leave more space for career, award and achievement clues.
        if "GOAL_RECORD" in families and rng.random() < 0.72:
            continue
        plan = [rng.choice(choices[d][f]) for d, f in zip((1, 2, 2, 3), families)]
        groups = []
        board = set()
        for i in plan:
            pool = sorted(eligible[i] - board)
            pool = [p for p in pool if not any(p in eligible[j] for j, _ in groups)]
            if len(pool) < 4:
                break
            ids = sorted(rng.sample(pool, 4))
            if eligible[i] & board:
                break
            groups.append([i, ids])
            board.update(ids)
        if len(board) != 16:
            continue
        counts = Counter(levels[p] for p in board)
        if (
            counts[0] not in (2, 3)
            or counts[1] not in (9, 10)
            or counts[2] not in (3, 4)
        ):
            continue
        key = tuple(sorted(board))
        if key in seen:
            continue
        hits = [pool & board for pool in eligible]
        if max(map(len, hits)) > 4:
            continue
        supported = {tuple(sorted(hit)) for hit in hits if len(hit) == 4}
        if len(supported) != 4:
            continue
        seen.add(key)
        boards.append(groups)
        if len(boards) == limit:
            break
    assert len(boards) >= 500
    assert len({criteria[i]["family"] for b in boards for i, _ in b}) == 10
    return boards


def link_bank(tm, national, ids, tiers, country, rng):
    graph = defaultdict(set)
    evidence = defaultdict(lambda: defaultdict(dict))

    def node(name):
        return ids.get(name, name)

    for p, partners in tm["edges"].items():
        graph[node(p)].update(map(node, partners))
    # National evidence is never used in place of a confirmed club appearance.
    clubgraph = {p: set(v) for p, v in graph.items()}
    for p, v in national.items():
        graph[p].update(v)
    sources = tm["links"] + [
        [
            "Ángel Di María",
            "David Luiz",
            "Benfica",
            "2010-04-01",
            "Liverpool",
            "UEL-20100401",
            "EL",
        ]
    ]
    for name, mate, club, date, opponent, mid, comp in sources:
        if not opponent or "Team Dubai" in opponent or len(opponent) > 32:
            continue
        if name not in ids or mate not in ids:
            continue
        a, b = ids[name], ids[mate]
        for x, y in [(a, b), (b, a)]:
            graph[x].add(y)
            evidence[x][club][y] = [club, date, opponent, mid, comp]
            clubgraph.setdefault(x, set()).add(y)
    names = {v: k for k, v in ids.items()}

    def level(p):
        return tiers[names[p]]

    def valid(p, clues):
        partners = [x[0] for x in clues]
        if len(set(partners)) != 5 or p in partners:
            return False
        if max(Counter(country.get(v, v) for v in partners).values()) > 2:
            return False
        return set.intersection(*(graph[x] for x in partners)) == {p}

    checked = set()
    for row in Path("data/internationals.txt").read_text().splitlines():
        target, *mates = row.split("|")
        for mate in mates:
            checked.add(frozenset((ids[target], ids[mate])))
    bank = []
    used = set()
    demo = ids["Ángel Di María"]
    example = [
        [ids[n], *evidence[demo][c][ids[n]]]
        for n, c in [
            ("David Luiz", "Benfica"),
            ("Wayne Rooney", "Manchester United"),
            ("Dušan Vlahović", "Juventus"),
            ("Marco Verratti", "Paris Saint-Germain"),
            ("Karim Benzema", "Real Madrid"),
        ]
    ]
    assert valid(demo, example)
    bank.append([demo, example])
    used.add(tuple(sorted(x[0] for x in example)))
    for p in sorted(evidence):
        options = evidence[p]
        if len(options) < 2 or level(p) > 1:
            continue
        if len(set().union(*options.values())) < 6:
            continue
        # Be conservative about national-only evidence for earlier careers with gaps.
        countries = [
            q
            for q in sorted(national[p])
            if q in names
            and q not in clubgraph[p]
            and frozenset((p, q)) in checked
            and not set(tm["clubs"].get(names[p], []))
            & set(tm["clubs"].get(names[q], []))
            and national[p][q][1] >= "2014"
            and q in clubgraph
        ]
        for mixed in (False, True):
            if mixed and not countries:
                continue
            needed = 4 if mixed else 5
            done = 0
            for _ in range(90):
                if done >= (3 if mixed else 9):
                    break
                order = list(options)
                rng.shuffle(order)
                # Round robin first across as many spells as possible, then allow one more per club.
                clues = []
                picked = set()
                for club in order * 3:
                    pool = sorted(set(options[club]) - picked)
                    if not pool:
                        continue
                    y = rng.choice(pool)
                    picked.add(y)
                    clues.append([y, *options[club][y]])
                    if len(clues) == needed:
                        break
                if len(clues) != needed:
                    continue
                if len(options) >= 3 and max(Counter(z[1] for z in clues).values()) > 2:
                    continue
                if mixed:
                    q = rng.choice(countries)
                    clues.append([q, *national[p][q]])
                key = tuple(sorted(z[0] for z in clues))
                if key in used or not valid(p, clues):
                    continue
                if sum(level(x[0]) == 0 for x in clues) > 2:
                    continue
                if not any(level(x[0]) == 2 for x in clues):
                    continue
                rng.shuffle(clues)
                clues.sort(key=lambda x: -level(x[0]))
                bank.append([p, clues])
                used.add(key)
                done += 1
    assert len(bank) > 500
    return bank

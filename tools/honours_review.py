"""Collect short factual lists for editorial checks in the separate review branch."""

from media import api
from bs4 import BeautifulSoup
import json, re
from pathlib import Path

out = {}
for title in json.loads(Path("data/editions.json").read_text()):
    try:
        result = api(
            "en.wikipedia.org",
            action="parse",
            page=title,
            prop="text|revid",
            redirects=1,
            formatversion=2,
        ).get("parse", {})
        doc = BeautifulSoup(result.get("text", ""), "html.parser")
        for tag in doc.select("sup,style,script,.sortkey"):
            tag.decompose()
        tables = []
        for table in doc.select("table.wikitable, table.plainrowheaders"):
            rows = []
            for tr in table.find_all("tr"):
                vals = [
                    " ".join(x.stripped_strings)[:55]
                    for x in tr.find_all(["td", "th"], recursive=False)
                ][:6]
                if len(vals) > 1:
                    rows.append(vals)
            if not rows:
                continue
            label = " ".join(rows[0]).lower()
            if not any(
                w in label
                for w in [
                    "player",
                    "rank",
                    "season",
                    "year",
                    "winner",
                    "nation",
                    "position",
                    "club",
                    "team",
                    "date",
                    "coach",
                    "award",
                    "goal",
                    "recipient",
                    "gk",
                    "keeper",
                    "assist",
                ]
            ):
                continue
            if len(rows) > 20:
                rows = rows[:12] + rows[-12:]
            tables.append(rows)
        lineups = (
            [t.get_text(strip=True) for t in doc.select("td .fn,td.fn,td.fn.org")][:90]
            if title.endswith("_final")
            else []
        )
        if title.endswith("_final"):
            for gk in doc.find_all("td", string=re.compile(r"^\s*GK\s*$")):
                squad = [
                    [x.get_text(strip=True)[:55] for x in row.select("td")[:3]]
                    for row in gk.find_parent("table").select("tr")[:12]
                ]
                if squad and squad not in tables:
                    tables.append(squad)
        out[title] = [result.get("revid"), tables, lineups]
        print(title, len(tables), flush=True)
    except Exception as e:
        out[title] = [None, [], [type(e).__name__, str(e)[:100]]]
Path("public/media/facts-review.json").write_text(json.dumps(out, ensure_ascii=False))

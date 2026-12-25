"""Collect short factual lists for editorial checks in the separate review branch."""

from media import api
from bs4 import BeautifulSoup
import json, re
from pathlib import Path

out = {}
for title in [
    "2025_Ballon_d'Or",
    "2024_Ballon_d'Or",
    "2023_Ballon_d'Or",
    "2019_Ballon_d'Or",
    "2010_FIFA_Ballon_d'Or",
    "2007_Ballon_d'Or",
    "Ballon_d'Or",
    "Golden_Boy_(award)",
    "Premier_League_Player_of_the_Season",
    "Premier_League_Young_Player_of_the_Season",
    "PFA_Players%27_Player_of_the_Year",
    "Premier_League_Playmaker_of_the_Season",
    "UEFA_Champions_League_Player_of_the_Season",
    "UEFA_Men's_Player_of_the_Year_Award",
    "List_of_UEFA_Champions_League_finals",
    "List_of_UEFA_European_Championship_finals",
    "List_of_FIFA_World_Cup_finals",
    "FIFA_Puskás_Award",
    "2025_UEFA_Champions_League_final",
    "2026_UEFA_Champions_League_final",
    "2025_FIFA_Club_World_Cup_final",
    "2025_UEFA_Europa_League_final",
    "2025_UEFA_Nations_League_final",
    "2026_UEFA_Europa_League_final",
    "2025–26_Premier_League",
    "2024–25_Premier_League",
    "2025–26_La_Liga",
    "2024–25_La_Liga",
    "2025–26_UEFA_Champions_League",
    "2024–25_UEFA_Champions_League",
    "2026_FIFA_World_Cup_final",
    "FIFA_World_Cup_awards",
    "UEFA_European_Championship_awards",
    "List_of_UEFA_Champions_League_hatricks",
]:
    title = title.replace("%27", "'")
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
        for table in doc.select(
            "table.wikitable, table.plainrowheaders,table:has(> tbody > tr > td > span.fn)"
        ):
            rows = []
            for tr in table.select(":scope > tbody > tr"):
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

"""Publish local, per-file author, source, licence and derivative information."""

from pathlib import Path
from html import escape
import json, re

folder = Path("public/media")
meta = json.loads((folder / "credits.json").read_text())
rows = []
assets = {}
for name, row in sorted(meta.items()):
    q = row["id"]
    assert re.fullmatch("Q[0-9]+", q)
    assert row["file"].startswith("https://commons.wikimedia.org/")
    assert row["terms"].startswith(
        ("https://creativecommons.org/", "https://commons.wikimedia.org/")
    )
    assert (folder / (q + ".webp")).is_file()
    assets[name] = q
    a = {key: escape(str(value)) for key, value in row.items()}
    rows.append(
        f"""<li><img width="58" height="65" src="media/{q}.webp" loading="lazy" alt=""><div><a href="{a["file"]}">{escape(name)}</a> · {a["artist"]} {a["credit"]} · <a href="{a["terms"]}">{a["license"]}</a> · <a href="https://www.wikidata.org/wiki/{q}">{q}</a></div></li>"""
    )
Path("assets.json").write_text(json.dumps(assets, ensure_ascii=False, indent=1))
Path("public/credits.html").write_text(
    """<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BallKnowledge · Wikimedia Commons</title><style>body{background:#0b1017;color:white;font:16px/1.6 system-ui;max-width:760px;padding:16px;margin:auto}a{color:#66f6ac}ul{padding:0}li{display:flex;align-items:center;gap:14px;padding-block:10px;border-bottom:1px solid #345;overflow-wrap:anywhere}img{object-fit:contain}</style><a href="./">← BallKnowledge</a><h1>Wikimedia Commons</h1><p>Миниатюры WebP уменьшены и могут кадрироваться при показе. Условия оригинала распространяются на производные версии. Товарные знаки принадлежат их владельцам.</p><p lang="en">Resized WebP thumbnails may appear cropped in the game. Each derivative retains the licence linked below. Trademarks belong to their owners.</p><ul>"""
    + "".join(rows)
    + "</ul></html>"
)

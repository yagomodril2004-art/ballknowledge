"""Import attributed Commons thumbnails. Discovery candidates are kept separate for manual review."""

from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
from PIL import Image, ImageOps
from io import BytesIO
from html import unescape
import json, re, time

out = Path("public/media")
out.mkdir(exist_ok=True)
ua = "BallKnowledge/3.0 (https://github.com/yagomodril2004-art/ballknowledge; educational football quiz)"


def get(url):
    for delay in (1, 5, 12):
        time.sleep(0.28)
        try:
            with urlopen(Request(url, headers={"User-Agent": ua}), timeout=16) as res:
                return res.read(8000000)
        except Exception as e:
            print(url[:75], e, flush=True)
            errors.append([urlsplit(url).netloc, str(e)[:80]])
            if getattr(e, "code", 0) in (400, 403, 404):
                break
            time.sleep(delay)
    return b""


def api(host, **kwargs):
    payload = get(
        "https://" + host + "/w/api.php?" + urlencode(dict(format="json", **kwargs))
    )
    data = json.loads(payload or "{}")
    if "error" in data:
        print(data["error"])
    return data


def batch(seq, n):
    for i in range(0, len(seq), n):
        yield seq[i : i + n]


def claims(entity, key):
    return [
        s["mainsnak"]["datavalue"]["value"]
        for s in entity.get("claims", {}).get(key, [])
        if s["rank"] != "deprecated" and "datavalue" in s["mainsnak"]
    ]


def sources():
    for kind, subjects in enumerate(json.load(open("tools/subjects.json"))):
        lookup = {v: k for k, v in subjects.items() if k not in skip}
        for chunk in batch(list(lookup), 16):
            data = api(
                "www.wikidata.org",
                action="wbgetentities",
                sites="enwiki",
                titles="|".join(chunk),
                props="claims|sitelinks",
                sitefilter="enwiki",
            )
            for q, e in data.get("entities", {}).items():
                title = e.get("sitelinks", {}).get("enwiki", {}).get("title")
                if title not in lookup:
                    continue
                if not kind and not any(v.get("id") == "Q5" for v in claims(e, "P31")):
                    continue
                values = claims(e, "P154" if kind else "P18")
                if values:
                    yield (
                        "File:" + values[0].replace("_", " "),
                        (lookup[title], q, kind),
                    )
            print(chunk[0], len(data.get("entities", {})), flush=True)


def clean(value):
    return " ".join(unescape(re.sub("<[^>]+>", " ", value)).split())


def download(info, subject, candidate=None):
    name, q, kind = subject
    if not re.fullmatch("Q[0-9]+", q):
        return
    meta = info.get("extmetadata", {})

    def attr(key):
        return clean(meta.get(key, {}).get("value", ""))

    license = attr("LicenseShortName")
    author = attr("Artist")
    if not author and license == "Public domain":
        author = "Public domain"
    if not author or not re.fullmatch(
        r"CC BY(-SA)? ([1-4]\.0|2\.5)( [a-z]{2})?|CC0|Public domain", license
    ):
        return
    if (
        "copyrighted" in license.lower()
        or attr("Restrictions")
        and "noncommercial" in attr("Restrictions").lower()
    ):
        return
    terms = attr("LicenseUrl").replace("http://", "https://")
    if license == "Public domain":
        terms = "https://commons.wikimedia.org/wiki/Commons:Public_domain"
    elif license == "CC0":
        terms = "https://creativecommons.org/publicdomain/zero/1.0/"
    if (
        not terms.startswith("https://creativecommons.org/")
        and license != "Public domain"
    ):
        return
    url = info.get("thumburl", "")
    summary.setdefault("examples", {})[name] = [url[:200], author[:60]]
    if urlsplit(url).hostname not in {
        "upload.wikimedia.org",
        "thumb.wikimedia.org",
    } or not url.startswith("https://"):
        return
    data = get(url)
    if not data:
        return
    img = Image.open(BytesIO(data))
    if img.width * img.height > 20000000:
        return
    if not candidate and not kind and img.width > img.height * 1.52:
        return
    img = ImageOps.exif_transpose(img).convert("RGBA")
    img.thumbnail((160, 160) if kind else (800, 600) if candidate else (220, 330))
    filename = candidate or q
    img.save(out / (filename + ".webp"), quality=85)
    entry = dict(
        id=q,
        club=kind,
        file=info["descriptionurl"],
        artist=author,
        license=license,
        terms=terms,
        credit=attr("Attribution"),
    )
    print(name, q, license, flush=True)
    if candidate:
        return entry
    result[name] = entry


errors = []
summary = {}
result = (
    json.loads((out / "credits.json").read_text())
    if (out / "credits.json").exists()
    else {}
)


def articles():
    for kind, subjects in enumerate(json.load(open("tools/subjects.json"))):
        if kind:
            continue
        for chunk in batch([k for k in subjects if k not in skip], 40):
            data = api(
                "en.wikipedia.org",
                action="query",
                titles="|".join(subjects[n] for n in chunk),
                prop="pageimages|pageprops",
                piprop="name",
                pilicense="free",
                ppprop="wikibase_item|disambiguation",
            )
            lookup = {subjects[n]: n for n in chunk}
            for p in data.get("query", {}).get("pages", {}).values():
                props = p.get("pageprops", {})
                if (
                    p["title"] in lookup
                    and p.get("pageimage")
                    and "wikibase_item" in props
                    and "disambiguation" not in props
                ):
                    yield (
                        "File:" + p["pageimage"].replace("_", " "),
                        (lookup[p["title"]], props["wikibase_item"], kind),
                    )


def redirects():
    lookup = {
        v: k
        for k, v in json.load(open("tools/subjects.json"))[0].items()
        if k not in skip
    }
    for chunk in batch(list(lookup), 30):
        data = api(
            "en.wikipedia.org",
            action="query",
            titles="|".join(chunk),
            redirects=1,
            prop="pageimages|pageprops",
            piprop="name",
            pilicense="free",
            ppprop="wikibase_item|disambiguation",
        )
        rev = {x["to"]: x["from"] for x in data.get("query", {}).get("redirects", [])}
        for p in data.get("query", {}).get("pages", {}).values():
            props = p.get("pageprops", {})
            title = rev.get(p["title"])
            if (
                title in lookup
                and p.get("pageimage")
                and "wikibase_item" in props
                and "disambiguation" not in props
            ):
                yield (
                    "File:" + p["pageimage"].replace("_", " "),
                    (lookup[title], props["wikibase_item"], 0),
                )


skip = (
    set(json.loads(Path("assets.json").read_text()))
    if Path("assets.json").exists()
    else set()
)


def alternative():
    # Match exact article titles and a second independent field (date of birth).
    remaining = {
        "Luis Suárez": (
            "1987-01-24",
            "Luis Suárez|Luis Alberto Suárez|Luis Suárez (football, 1987)|Luis Suárez (calciatore 1987)",
        ),
        "Xavi": ("1980-01-25", "Xavi Hernández|Xavi|Xavier Hernández"),
        "Giorgio Chiellini": ("1984-08-14", "Giorgio Chiellini"),
        "Adriano": ("1982-02-17", "Adriano Leite Ribeiro|Adriano (football, 1982)"),
        "Matteo Politano": ("1993-08-03", "Matteo Politano"),
        "Nicolas Anelka": ("1979-03-14", "Nicolas Anelka"),
        "Lorenzo Insigne": ("1991-06-04", "Lorenzo Insigne"),
        "Fernando": ("1987-07-25", "Fernando Francisco Reges|Fernando Reges"),
        "Raúl García": ("1986-07-11", "Raúl García Escudero|Raúl García"),
        "Diego López": ("1981-11-03", "Diego López Rodríguez|Diego López"),
        "Paul Robinson": (
            "1979-10-15",
            "Paul Robinson (football)|Paul Robinson (1979)|Paul Robinson",
        ),
    }
    days = {v[0]: k for k, v in remaining.items() if k not in skip}
    for lang in ["es", "fr", "de", "it", "pt"]:
        titles = "|".join(t for date, t in remaining.values() if date in days)
        data = api(
            lang + ".wikipedia.org",
            action="query",
            titles=titles,
            redirects=1,
            prop="pageimages|pageprops",
            piprop="name",
            pilicense="free",
            ppprop="wikibase_item|disambiguation",
        )
        candidates = {
            p["pageprops"]["wikibase_item"]: p["pageimage"]
            for p in data.get("query", {}).get("pages", {}).values()
            if p.get("pageimage") and "wikibase_item" in p.get("pageprops", {})
        }
        if not candidates:
            continue
        entities = api(
            "www.wikidata.org",
            action="wbgetentities",
            ids="|".join(candidates),
            props="claims",
        )
        for q, e in entities.get("entities", {}).items():
            for date in claims(e, "P569"):
                name = days.get(date["time"][1:11])
                if name:
                    for image in [candidates[q]] + claims(e, "P18")[:1]:
                        yield "File:" + image.replace("_", " "), (name, q, 0)


def update():
    todo = dict(alternative())
    todo.update(redirects())
    todo.update(articles())
    summary["wiki"] = len(todo)
    wd = dict(sources())
    summary["wikidata"] = len(wd)
    todo.update(wd)
    summary["claims"] = todo
    summary["files"] = {}
    summary["errors"] = errors
    print("Claims", len(todo))
    for chunk in batch(list(todo), 15):
        data = api(
            "commons.wikimedia.org",
            action="query",
            titles="|".join(chunk),
            prop="imageinfo",
            iiprop="url|extmetadata|size",
            iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist|Attribution|Restrictions",
            iiurlwidth=250,
        )
        for page in data.get("query", {}).get("pages", {}).values():
            summary["files"][page["title"]] = [
                page.get("imageinfo", [{}])[0]
                .get("extmetadata", {})
                .get(k, {})
                .get("value", "")
                for k in ("LicenseShortName", "LicenseUrl")
            ]
            if (
                page["title"] in todo
                and "imageinfo" in page
                and todo[page["title"]][0] not in result
            ):
                try:
                    download(page["imageinfo"][0], todo[page["title"]])
                except Exception as err:
                    errors.append(str(err)[:120])
        (out / "credits.json").write_text(
            json.dumps(result, ensure_ascii=False, indent=1)
        )
    print("Imported", len(result))
    (out / "review.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1))


def discover():
    # Keep search results separate. A match in a title is not proof of identity.
    subjects = json.loads(Path("tools/subjects.json").read_text())
    active = set(json.loads(Path("public/db.json").read_text())["players"].values())
    review = {}
    seen = set()
    for kind, group in enumerate(subjects):
        names = {
            title: name
            for name, title in group.items()
            if name not in skip and (kind or name in active)
        }
        for chunk in batch(list(names), 30):
            pages = api(
                "en.wikipedia.org",
                action="query",
                titles="|".join(chunk),
                redirects=1,
                prop="pageprops",
                ppprop="wikibase_item|disambiguation",
            ).get("query", {})
            redirects = {x["to"]: x["from"] for x in pages.get("redirects", [])}
            for p in pages.get("pages", {}).values():
                props = p.get("pageprops", {})
                identity = props.get("wikibase_item")
                title = redirects.get(p["title"], p["title"])
                if not identity or "disambiguation" in props or title not in names:
                    continue
                name = names[title]
                term = {
                    "Barcelona": "FC Barcelona",
                    "Lyon": "Olympique Lyonnais",
                    "Monaco": "AS Monaco",
                    "Atlético Madrid": "Atlético de Madrid",
                    "Salzburg": "Red Bull Salzburg",
                    "Ajax": "AFC Ajax",
                    "Paris Saint-Germain": "Paris Saint-Germain",
                }.get(name, name)
                # Search only for candidate club graphics. Use the Wikidata image of
                # a player for a wide shot requiring manual crop and identity checks.
                if kind:
                    request = dict(
                        generator="search",
                        gsrsearch=f'intitle:"{term}" filetype:drawing -intitle:Kit',
                        gsrnamespace=6,
                        gsrlimit=25,
                    )
                else:
                    entity = (
                        api(
                            "www.wikidata.org",
                            action="wbgetentities",
                            ids=identity,
                            props="claims",
                        )
                        .get("entities", {})
                        .get(identity, {})
                    )
                    titles = ["File:" + v for v in claims(entity, "P18")]
                    if not titles:
                        continue
                    request = dict(titles="|".join(titles))
                found = (
                    api(
                        "commons.wikimedia.org",
                        action="query",
                        **request,
                        prop="imageinfo",
                        iiprop="url|extmetadata|size",
                        iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist|Attribution|Restrictions",
                        iiurlwidth=250 if kind else 800,
                    )
                    .get("query", {})
                    .get("pages", {})
                )
                limit = 3 if kind else 12
                for file in sorted(found.values(), key=lambda p: p.get("index", 0)):
                    if limit == 0:
                        break
                    key = "candidate-" + str(file["pageid"])
                    if key in seen or not file.get("imageinfo"):
                        continue
                    if kind and not re.search(
                        r"logo|crest|badge|escudo|emblem|shield|insignia|wordmark|wappen|scudetto|escut",
                        file["title"],
                        re.I,
                    ):
                        continue
                    seen.add(key)
                    try:
                        entry = download(
                            file["imageinfo"][0], (name, identity, kind), key
                        )
                        if entry:
                            review[key] = [name, entry]
                            limit -= 1
                    except Exception as err:
                        print("Skipping", key, str(err)[:80])
    (out / "candidates.json").write_text(
        json.dumps(review, ensure_ascii=False, indent=1)
    )


if __name__ == "__main__":
    import sys

    if "--discover" in sys.argv:
        discover()
    else:
        update()

from pathlib import Path
import hashlib, json

root = Path("dist")
# Separate entry for shared games so installed releases with a cached root can open them immediately.
(root / "play.html").write_bytes((root / "index.html").read_bytes())
files = sorted(
    x
    for x in root.rglob("*")
    if x.is_file()
    and x.suffix not in (".mp4", ".webp", ".jpg")
    and "media" not in x.parts
    and x.name != "credits.html"
    and x.name != "sw.js"
)
key = hashlib.sha256(
    Path(__file__).read_bytes() + b"".join(x.read_bytes() for x in files)
).hexdigest()[:16]
(root / "sw.js").write_text(
    'const key="bk-'
    + key
    + '", files='
    + json.dumps(["./"] + ["./" + str(x.relative_to(root)) for x in files])
    + """;
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bk-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET'&&!e.request.headers.has('range'))e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true,ignoreSearch:true})).then(x=>x||fetch(e.request)))}
"""
)

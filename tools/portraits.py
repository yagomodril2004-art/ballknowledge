"""Calculate CSS viewports for existing licensed photos. No images or face descriptors are saved."""

import json, sys
from pathlib import Path
import cv2

root = Path(sys.argv[1])
cv2.setNumThreads(2)
net = cv2.dnn.readNetFromCaffe(
    str(root / "deploy.prototxt"), str(root / "res10.caffemodel")
)


def area(a):
    return (a[5] - a[3]) * (a[6] - a[4])


def viewport(image):
    h, w = image.shape[:2]
    net.setInput(cv2.dnn.blobFromImage(image, 1, (300, 300), (104, 177, 123)))
    faces = sorted(
        (f.tolist() for f in net.forward()[0, 0] if f[2] > 0.85), key=area, reverse=True
    )
    if not faces or len(faces) > 1 and area(faces[1]) > area(faces[0]) * 0.25:
        return
    x1, y1, x2, y2 = faces[0][3:]
    # Leave space for the hair, chin and shoulders. Keep small faces sharp.
    side = min(h, w, max(56, (y2 - y1) * h * 1.95, (x2 - x1) * w * 2.15))
    x = max(0, min(w - side, (x1 + x2) * w / 2 - side * 0.5))
    y = max(0, min(h - side, (y1 + y2) * h / 2 - side * 0.52))
    return [round(100 * z / side, 1) for z in (w, -x, -y)]


frames = {}
for item in json.loads(Path("public/media/credits.json").read_text()).values():
    if item["club"]:
        continue
    q = item["id"]
    rect = viewport(cv2.imread("public/media/" + q + ".webp"))
    if rect:
        frames[q] = rect
# Review exceptions for profile views, group photos and smaller distant subjects.
# CSS width, left and top in percent of the square frame, keyed by Wikidata ID.
manual = {
    "Q6789694": [400, -157, 0],
    "Q368441": [228, -62, 0],
    "Q134976": [200, -46, -6],
    "Q93563": [222, -67, 0],
    "Q19882816": [159, -33, 0],
    "Q181921": [173, -34, 0],
    "Q315294": [167, -40, -20],
    "Q189827": [156, -39, -18],
    "Q1756086": [160, -30, 0],
    "Q59655998": [172, -46, 0],
    "Q2469796": [135, -30, 0],
    "Q151838": [100, 0, -4],
    "Q23884186": [100, 0, 0],
    "Q9354": [380, -153, -55],
    "Q20641319": [128, -10, 0],
    "Q483145": [100, 0, -20],
    "Q310181": [108, 0, -24],
    "Q26259982": [135, -20, 0],
    "Q503137": [100, 0, 0],
    "Q1939": [169, -25, 0],
    "Q20641306": [100, 0, 0],
    "Q232789": [100, 0, 0],
}
frames.update(
    {
        q: bounds
        for q, bounds in manual.items()
        if Path("public/media", q + ".webp").exists()
    }
)
print("Portrait viewports", len(frames))
Path("portraits.json").write_text(
    json.dumps(frames, sort_keys=True, separators=(",", ":"))
)

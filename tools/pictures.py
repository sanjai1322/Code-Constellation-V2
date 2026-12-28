"""Makes the pictures a project needs besides its own: python3 tools/pictures.py  (needs Pillow)

For every project in build-pages.mjs that does not have them yet:
- dist/assets/share/<slug>.jpg        its cover, cropped to 1200 x 630, for WhatsApp, LinkedIn and Google
- dist/assets/work/<slug>/<name>-m.webp   a lighter copy of every large picture, for phones
Existing pictures are never touched. Delete one to have it made again."""
import glob, os, re
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist", "assets")
source = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-pages.mjs"), encoding="utf-8").read()
made = []
for m in re.finditer(r'\n    slug: "([a-z0-9-]+)"(.*?)(?=\n  \{\n    slug:|\n\];)', source, re.S):
    slug, body = m.group(1), m.group(2)
    cover = re.search(r'\n    image: "([^"]+)"', body).group(1)
    hero = re.search(r'hero: \["([^"]+)"', body)
    share = os.path.join(ROOT, "share", slug + ".jpg")
    if not os.path.exists(share):
        im = Image.open(os.path.join(ROOT, cover + ".webp")).convert("RGB")
        h = round(im.width * 630 / 1200)
        top = max(0, (im.height - h) // 2)
        im.crop((0, top, im.width, top + h)).resize((1200, 630), Image.LANCZOS).save(share, "JPEG", quality=84, optimize=True, progressive=True)
        made.append(share)
    for path in sorted(glob.glob(os.path.join(ROOT, "work", slug, "*.webp"))):
        name = os.path.basename(path)[:-5]
        small = path[:-5] + "-m.webp"
        if name.endswith("-m") or name.startswith("film-") or os.path.exists(small):
            continue
        im = Image.open(path)
        width = 1600 if hero and hero.group(1) == name else 1280
        if im.width < width * 1.3:
            continue
        im.convert("RGB").resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(small, "WEBP", quality=84 if name.startswith(("site-", "panel-")) else 80, method=5)
        made.append(small)
print(f"{len(made)} pictures made")
for p in made:
    print("  " + os.path.relpath(p, os.path.dirname(ROOT)))

"""Films, step 4: one iconic image per film, picked on TMDB. The game loads it online during play: nothing is saved here.
usage: python3 film_images.py <cache_dir> [tmdb | sheets | finish]     ("tmdb" needs a read token in tmdb.txt)
  tmdb     : download the thumbnails of the films that have no choice yet in film_images.txt
  sheets : assemble numbered contact sheets, to be checked by eye; index.json gives, for each number, the line to copy into film_images.txt
  finish : write ../data/images.json"""
import collections as C, concurrent.futures as cf, hashlib, json, pathlib, sys, threading, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont
from collect import CACHE, UA, get
from film_build import BANNED, NICHE, find, forms, works, year
from film_music import ALLW, fame, names
from films import people
from names import norm

HERE, STILLS = pathlib.Path(__file__).parent, CACHE / "stills"
POOL, POOL_FR, TARGET, FRENCH = 3600, 900, 1544, .26
FONT = ImageFont.load_default(14)
PICKS = {}  # film → image path on TMDB, or "none" (no image)
for l in (HERE / "lists" / "film_images.txt").read_text().splitlines():
    if l.strip() and l[0] != "#": q, n = [p.strip() for p in l.split("|")][:2]; PICKS[q] = n

lock, slot = threading.Lock(), C.defaultdict(float)
def fetch(url, gap):
    """Download without rushing: at most one request every `gap` seconds per site"""
    host = urllib.parse.urlparse(url).netloc.split(".", 1)[-1]
    with lock: t = max(time.time(), slot[host]); slot[host] = t + gap
    time.sleep(max(0, t - time.time()))
    return urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers={"User-Agent": UA}), timeout=30).read()

def pool():
    films = sorted((w for w in ALLW if w["kind"] == "film" and w["directors"] and 1970 <= year(w)[0] <= 2025 and norm(names(w)[0]) not in BANNED), key=fame, reverse=True)
    french = [w for w in films if w["french"]][:POOL_FR]
    fr = {w["q"] for w in french}
    return french + [w for w in films if w["q"] not in fr][:POOL]

def tmdb_page(w, more=""):
    """TMDB entry of a film or series, found by its Wikidata ID: no namesake possible"""
    api, head = "https://api.themoviedb.org/3/", {"Authorization": f"Bearer {(HERE / 'tmdb.txt').read_text().strip()}"}
    found = get(f"{api}find/{w['q']}?external_source=wikidata_id", .04, head); kind = "movie" if w["kind"] == "film" else "tv"
    found = found.get(kind + "_results")
    return get(f"{api}{kind}/{found[0]['id']}{more}", .04, head) if found else {}

def billing(w):
    """Actors in billing order"""
    return [c["name"] for c in tmdb_page(w, "/credits").get("cast", [])]

def billed(w, cast):
    """Wikidata lists actors in no order and sometimes forgets the star: add the first six billed and put everything back in order"""
    if not cast: return []   # cartoon: nobody names the voice actors
    bill = billing(w); order = [norm(n) for n in bill]; mine = {norm(n) for n in cast}
    return sorted(cast + [n for n in bill[:6] if norm(n) not in mine], key=lambda n: order.index(norm(n)) if norm(n) in order else 999)

def shots(w):
    """TMDB images without text, best rated first. Film found by its Wikidata ID: no namesake possible."""
    api, head = "https://api.themoviedb.org/3/", {"Authorization": f"Bearer {(HERE / 'tmdb.txt').read_text().strip()}"}
    found = get(f"{api}find/{w['q']}?external_source=wikidata_id", .05, head).get("movie_results")
    if not found or found[0]["adult"]: return []
    free = [b for b in get(f"{api}movie/{found[0]['id']}/images", .05, head).get("backdrops", []) if not b["iso_639_1"]]
    return [b["file_path"] for b in sorted(free, key=lambda b: (b["vote_count"] > 0, b["vote_average"], b["vote_count"]), reverse=True)]

def tmdb():
    """Four thumbnails per film without a choice; the file name keeps the rank and the image path"""
    count = C.Counter()
    def one(w):
        folder = STILLS / w["q"]
        try:
            folder.mkdir(parents=True, exist_ok=True); found = shots(w)[:4]
            for i, path in enumerate(found):
                f = folder / f"{i}_{path[1:]}"
                if not f.exists(): f.write_bytes(fetch("https://image.tmdb.org/t/p/w300" + path, .04))
            count["with images" if found else "without image"] += 1
        except OSError as e: count[f"failed {str(e)[:30]}"] += 1
    with cf.ThreadPoolExecutor(6) as p:
        for i, _ in enumerate(p.map(one, todo())):
            if i % 100 == 0: print(i, dict(count), flush=True)
    print("done", dict(count))

def todo(): return [w for w in sorted(pool(), key=fame, reverse=True) if w["q"] not in PICKS]

def ident(w): return "i" + hashlib.sha1(w["q"].encode()).hexdigest()[:9]

def sheets():
    folder = CACHE / "sheets"; folder.mkdir(exist_ok=True); columns, rows, W, H = 8, 10, 200, 131
    cells = [(w, p) for w in todo() for p in sorted((STILLS / w["q"]).glob("[0-3]_*.jpg"))]
    (folder / "index.json").write_text("[\n" + ",\n".join(json.dumps(f"{i} : {w['q']} | /{p.name[2:]} | {names(w)[0]}", ensure_ascii=False) for i, (w, p) in enumerate(cells)) + "\n]\n")
    for s in range(0, len(cells), columns * rows):
        sheet = Image.new("RGB", (W * columns, H * rows), "black"); draw = ImageDraw.Draw(sheet)
        for i, (w, p) in enumerate(cells[s:s + columns * rows]):
            x, y = i % columns * W, i // columns * H
            im = Image.open(p).convert("RGB"); im.thumbnail((W - 6, H - 20)); sheet.paste(im, (x, y + 18))
            draw.text((x + 2, y + 1), f"{s + i} {names(w)[0][:W // 11]} {year(w)[0]}", fill="yellow", font=FONT)
        sheet.save(folder / f"{s // (columns * rows):03}.jpg", quality=78)
    print(len(cells), "cells in", folder)

def finish():
    out = []
    ready = sorted((w for w in pool() if PICKS.get(w["q"], "none") != "none"), key=fame, reverse=True)
    french = [w for w in ready if w["french"]]; fr = {w["q"] for w in french}
    def take(films, wanted):
        got = []
        for w in films:
            root = find(w["q"]); saga = norm(names(works[root])[0]) if root in works else root
            if len(got) < wanted: got.append((w, saga))  # every film of a saga: the game draws only one per session
        return got
    a = take(french, round(TARGET * FRENCH)); chosen = sorted(a + take([w for w in ready if w["q"] not in fr], TARGET - len(a)), key=lambda x: -fame(x[0]))
    named = people(p for w, _ in chosen for p in w["directors"] + w["cast"])
    for i, (w, saga) in enumerate(chosen):
        titles = forms(w); directors, cast = ([n for n in dict.fromkeys(named.get(p) for p in w[k]) if n] for k in ("directors", "cast"))
        if not directors: print("no director:", titles[0]); continue
        e = dict(id=ident(w), image=PICKS[w["q"]], artist=" & ".join(directors[:2]), by=[n for n in dict.fromkeys(billed(w, cast) + directors[2:]) if n not in directors[:2]], title=titles[0], titles=titles[1:],
                 year=year(w)[0], style="screen", kind="film", saga=saga, tier=next(t for t, limit in ((1, .19), (2, .42), (3, .66), (4, 1 - NICHE), (5, 2)) if i / len(chosen) < limit))
        out.append(e)
    (HERE.parent / "data" / "images.json").write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
    print(len(out), "images, of which French", len(a), "decades", sorted(C.Counter(e["year"] // 10 * 10 for e in out).items()))

if __name__ == "__main__":
    {"tmdb": tmdb, "sheets": sheets, "finish": finish}[sys.argv[2] if len(sys.argv) > 2 else "finish"]()

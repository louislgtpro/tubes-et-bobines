"""Films and series, step 5: one video clip per work, taken from Apple's public trailers. Nothing is stored: only the address and the passage to show are kept.
usage: python3 film_videos.py <cache_dir> [search | analyze | finish]
  search : find the trailer of each film (Apple ID from Wikidata) and the episodes of each series
             (compile first: swiftc -O read_text.swift -o <cache_dir>/read_text)
  analyze : pick 30 seconds where neither the title nor the names can be read, using the Mac's text recognition
  finish : write ../data/videos.json"""
import collections as C, concurrent.futures as cf, difflib, json, pathlib, subprocess, sys, tempfile, urllib.parse
from collect import CACHE, get
from film_build import BANNED, find, forms, works, year
from film_images import billed, billing, ident, tmdb_page
from film_music import ALLW, fame, names
from films import people, sparql
from names import norm

HERE, FILMS, SERIES = pathlib.Path(__file__).parent, 1300, 220
REFUSED = {"Q30005220", "Q485668", "Q183555", "Q11572", "Q222939"}  # rejected by eye: 1975 series, 2026 remake, director's name, another 2024 version, title engraved on the box
STORES = ("fr", "us", "gb", "ca")  # French version first
apple = lambda path: get("https://itunes.apple.com/" + path, 3.1).get("results", [])  # at most 20 requests per minute

def pool():
    known = lambda kind: sorted((w for w in ALLW if w["kind"] == kind and 1970 <= year(w)[0] <= 2026 and names(w) and norm(names(w)[0]) not in BANNED), key=fame, reverse=True)
    films = [w for w in known("film") if w["directors"]]
    french = [w for w in films if w["french"]][:350]; fr = {w["q"] for w in french}
    return french + [w for w in films if w["q"] not in fr][:FILMS - len(french)], known("series")[:SERIES]

def search():
    films, series = pool(); saved = CACHE / "apple_ids.json"
    if not saved.exists():
        ids = C.defaultdict(list)
        for b in sparql("SELECT ?f ?v WHERE { ?f wdt:P6398 ?v }"): ids[b["f"]].append(b["v"])
        saved.write_text(json.dumps(ids))
    ids = json.loads(saved.read_text())
    out, todo = {}, {i: w for w in films for i in ids.get(w["q"], [])}
    print(len(films), "films,", len({w["q"] for w in todo.values()}), "with an Apple ID", flush=True)
    for store in STORES:
        left = [i for i, w in todo.items() if w["q"] not in out]
        for n in range(0, len(left), 100):
            for r in apple(f"lookup?country={store}&id=" + ",".join(left[n:n + 100])):
                w = todo.get(str(r.get("trackId")))
                if w and r.get("previewUrl") and w["q"] not in out: out[w["q"]] = [dict(store=store, id=r["trackId"], url=r["previewUrl"])]
        print(store, len(out), flush=True)
    for w in series:
        mine = {norm(n) for n in names(w)}
        for store in ("fr", "us"):
            seasons = [r for r in apple(f"search?country={store}&entity=tvSeason&limit=25&term=" + urllib.parse.quote(names(w)[0] if store == "fr" else w["en"] or names(w)[0])) if norm(r.get("artistName", "")) in mine]
            if not seasons: continue
            eps = [r for r in apple(f"lookup?country={store}&entity=tvEpisode&limit=60&id={seasons[0]['collectionId']}") if r.get("previewUrl") and r.get("trackNumber", 0) > 1]
            if eps: out[w["q"]] = [dict(store=store, id=r["trackId"], url=r["previewUrl"]) for r in eps[1::max(1, len(eps) // 4)][:4]]; break
    (CACHE / "videos_found.json").write_text(json.dumps(out)); print("done", len(out), "of which series", sum(w["q"] in out for w in series), flush=True)

SECONDS, KEEP = 31, (680, 150)   # length watched; number of films and series

def telling(w, cast):
    """Tells whether a text read on screen gives away the answer: title, director, actor or year"""
    flat = lambda s: norm(s).replace(" ", "")
    titles = {flat(n) for n in forms(w)}; people = {flat(n) for n in cast if len(flat(n)) > 5}; y = str(year(w)[0])
    def check(line):
        t = flat(line)
        if not t: return False
        if y in line or any(p in t or len(t) > 5 and difflib.SequenceMatcher(None, p, t).ratio() > .8 for p in people): return True
        return any(t == n or len(n) >= 5 and (n in t or difflib.SequenceMatcher(None, n, t).ratio() > .72) or len(n) < 5 and n in norm(line).split() for n in titles)
    return check

def creators(w): return [c["name"] for c in tmdb_page(w).get("created_by", [])]   # empty for a film

def analyse():
    films, series = pool(); found = json.loads((CACHE / "videos_found.json").read_text()); saved = CACHE / "videos_ok.json"
    done = json.loads(saved.read_text()) if saved.exists() else {}
    films = [w for w in films if w["q"] in found]; french = [w for w in films if w["french"]][:round(KEEP[0] * .3)]; fr = {w["q"] for w in french}
    todo = [w for w in french + [w for w in films if w["q"] not in fr][:KEEP[0] - len(french)] + [w for w in series if w["q"] in found][:KEEP[1]] if w["q"] not in done]
    who = people(p for w in todo for p in w["directors"] + w["cast"]); print(len(todo), "trailers to watch", flush=True)
    subprocess.run([str(CACHE / "read_text"), str(next((CACHE / "stills").glob("*/*.jpg")))], capture_output=True)  # the first run loads the model: nearly a minute
    sheets = CACHE / "video_sheets"; sheets.mkdir(exist_ok=True)
    def one(w):
        check = telling(w, [who[p] for p in w["directors"] + w["cast"] if who.get(p)] + billing(w)[:15] + creators(w)); why = []
        for v in found[w["q"]]:
            try: length = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v["url"]], capture_output=True, text=True, timeout=30).stdout)
            except (ValueError, subprocess.TimeoutExpired): why.append("unreadable"); continue
            starts = [0] if length < 45 else [s for s in (max(12, round(length * .25)), round(length * .42), 12) if s + SECONDS < length * .82]
            for start in dict.fromkeys(starts):
                with tempfile.TemporaryDirectory() as d:
                    try: subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-ss", str(start), "-i", v["url"], "-t", str(SECONDS), "-an", "-vf", "fps=1,scale=640:-2", "-q:v", "4", d + "/%02d.jpg"], capture_output=True, timeout=120)
                    except subprocess.TimeoutExpired: why.append("too slow"); continue
                    frames = sorted(pathlib.Path(d).glob("*.jpg"))
                    if len(frames) < 28: why.append(f"{len(frames)} frames"); continue
                    read = [l.split("\t", 1)[1] for l in subprocess.run([str(CACHE / "read_text"), *map(str, frames)], capture_output=True, text=True).stdout.splitlines()]
                    bad = next((t for l in [*read, " ".join(read)] for t in [l, *l.split(" / ")] if check(t)), None)  # all joined too: a name may be split over several lines
                    if bad: why.append(bad[:60]); continue
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/%02d.jpg", "-vf", "select='not(mod(n-2,5))',scale=240:-2,tile=6x1", "-frames:v", "1", str(sheets / f"{w['q']}.jpg")], capture_output=True)
                return w["q"], dict(store=v["store"], id=v["id"], start=start, text=" / ".join(dict.fromkeys(t for l in read for t in l.split(" / ") if t)), why=why)
        return w["q"], dict(why=why)
    with cf.ThreadPoolExecutor(4) as p:
        for n, (q, r) in enumerate(p.map(one, todo), 1):
            done[q] = r
            if n % 20 == 0 or n == len(todo): saved.write_text(json.dumps(done, ensure_ascii=False)); print(n, sum("id" in r for r in done.values()), "kept", flush=True)

def finish():
    done = json.loads((CACHE / "videos_ok.json").read_text()); chosen = [works[q] for q, r in done.items() if "id" in r and q not in REFUSED and forms(works[q])]
    named = people(p for w in chosen for p in w["directors"] + w["cast"]); out = []
    for w in chosen:
        titles = forms(w); directors, cast = ([n for n in dict.fromkeys(named.get(p) for p in w[k]) if n] for k in ("directors", "cast"))
        cast = billed(w, cast)
        if w["kind"] == "series": directors = creators(w)   # a series has a creator, not a regular director
        makers = directors[:2] or cast[:2]
        if not makers: print("no name:", titles[0]); continue
        root = find(w["q"]); r = done[w["q"]]
        out.append(dict(id="v" + ident(w)[1:], video=True, artist=" & ".join(makers), by=[n for n in dict.fromkeys(cast + directors) if n not in makers], title=titles[0], titles=titles[1:], year=year(w)[0], style="screen",
                        kind=w["kind"], saga=norm(names(works[root])[0]) if root in works else root, tier=0, apple=r["id"], store=r["store"], start=r["start"]))
    (HERE.parent / "data" / "videos.json").write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
    print(len(out), "videos, of which series", sum(e["kind"] == "series" for e in out), "decades", sorted(C.Counter(e["year"] // 10 * 10 for e in out).items()))

if __name__ == "__main__":
    step = sys.argv[2] if len(sys.argv) > 2 else "finish"
    {"search": search, "analyze": analyse, "finish": finish}[step]()

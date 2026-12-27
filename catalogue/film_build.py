"""Films and series, step 3: assemble ../data/films.json.
usage: python3 film_build.py <cache_dir>"""
import collections as C, concurrent.futures as cf, json, pathlib, re, sys
from collect import CACHE, get
from film_music import ALLW, fame, names, same
from names import FEAT, clean_title, norm

TARGET = {"film": 1100, "series": 260}
FRENCH, NICHE, PER_SAGA = .27, .14, 2
HERE = pathlib.Path(__file__).parent
works = {w["q"]: w for w in ALLW}
rules = [[p.strip() for p in l.split("|")] for l in (HERE / "lists" / "film_fixes.txt").read_text().splitlines() if l.strip() and l[0] != "#"]
BANNED = {norm(r[1]) for r in rules if r[0] == "no" and len(r) == 2}                       # unsuitable music or work
WRONG = {(norm(r[1]), int(r[2])) for r in rules if r[0] == "no" and len(r) == 3}  # an album was found, but for another work with the same name
YEARS = {(norm(r[1]), int(r[2])): int(r[3]) for r in rules if r[0] == "year"}

def year(w):
    """Year given by the Wikidata description ("1994 film by…"), otherwise the earliest known date"""
    m = re.match(r"(?:.*?\b)?((?:19|20)\d\d)\b", w["desc"]); y = int(m[1]) if m else w["year"]
    return YEARS.get((norm(names(w)[0]), y), y), not m or y == w["year"]

ROMAN = dict(zip("II III IV V VI VII VIII IX".split(), range(2, 10)))
def forms(w):
    """Accepted titles: French, English, original, without subtitle, "Rocky 3" and "Rocky III" alike."""
    out = []
    for n in names(w):
        if len(norm(n)) < 2 and n != "V" and n != "H": continue
        out += [n] + [p for p in [re.split(r"\s*:\s|\s+[-–—]\s+|,\s(?:chapitre|partie|volume|le film)", n)[0]] if len(norm(p)) > 2]
    for n in list(out):
        for r, d in ROMAN.items():
            out += [re.sub(rf"\b{r}\b", str(d), n)] if re.search(rf"\S {r}\b", n) else []
            out += [re.sub(rf"\b{d}\b", r, n)] if re.search(rf"\S {d}\b", n) else []
    return [n for n in dict.fromkeys(out) if norm(n)]

titled = C.defaultdict(list)
def register(w):
    for n in {norm(n) for n in names(w)}: titled[n].append(w)
for w in ALLW: register(w)
def work_for(title, y): return max((w for w in titled[norm(title)] if abs(year(w)[0] - y) <= 1), key=fame, default=None)

hand = json.loads((CACHE / "film_curated.json").read_text())
for title, y, *_ in (o["line"] for o in hand if o["track"]):  # mostly cartoons, which Wikidata files separately: medium popularity
    if int(y) >= 1970 and not work_for(title, int(y)):
        w = dict(q="main:" + norm(title), kind="film" if title in ("F1, le film", "Neuilly sa mère !", "La Fille en rouge") else "series", fr=title, en=None, alt=[], desc="", year=int(y), links=40, views=120, wiki=None, countries=[], french=False, franchise=[], composers=[], directors=[], cast=[])
        ALLW.append(w); works[w["q"]] = w; register(w)

# Sagas: works linked by the same film series or franchise, except catch-all ones (Marvel universe, Disney classics…).
size = C.Counter(f for w in ALLW for f in w["franchise"])
root = {}
def find(x):
    while root.setdefault(x, x) != x: x = root[x]
    return x
for w in ALLW:
    for f in w["franchise"]:
        if size[f] <= 14: root[find(w["q"])] = find(f)
by_title = {}
for w in ALLW:  # the film and the series of the same name, or "Rocky" and "Rocky 2"
    base = norm(re.sub(r"\s+(\d|[IVX]+)$", "", re.split(r"\s*:\s", names(w)[0])[0])) if names(w) else ""
    if len(base) > 3: root[find(w["q"])] = find(by_title.setdefault(base, w["q"]))

def entry(w, track, hand, by_composer):
    who = re.sub(r"^multi-interpr.*|^various artists$", "", track["artist"]["name"], flags=re.I)
    composers = list(dict.fromkeys(w["composers"]))[:3]
    artist = who if hand or not composers else " & ".join(composers)
    if not artist: return None
    song = re.sub(r"\s*[(\[][^)\]]*(from|soundtrack|theme from|bande originale|remaster|edit|version|score)[^)\]]*[)\]]", "", clean_title(track["title"]) or track["title"], flags=re.I).strip()
    y, _ = year(w)
    if not 1970 <= y <= 2026: return None
    people = [p for p in dict.fromkeys([who, *composers]) if p and p != artist and norm(p)]
    titles = forms(w); song = song or track["title"]
    if who and who != artist and not any(same(norm(who), norm(c)) for c in composers): song += f" ({who})"  # song from the soundtrack: the performer is shown too
    return dict(id=track["id"], artist=artist, by=people, title=titles[0], titles=titles[1:], song=song, year=y, style="screen", kind=w["kind"], saga=norm(names(works[find(w["q"])])[0]) if find(w["q"]) in works else find(w["q"]))

def main():
    rows, missing = [], []
    for o in hand:
        title, y, artist, song = o["line"][:4]; y = int(y)
        if y < 1970 or norm(title) in BANNED: continue
        w = work_for(title, y)
        if not w or not o["track"]: missing.append((title, y, artist, song, "unknown work" if not w else "not found on Deezer")); continue
        if o["line"][4:]: o["track"]["artist"]["name"] = o["line"][4]
        rows.append((w, o["track"], True, False))
    done = {w["q"] for w, *_ in rows}
    for o in json.loads((CACHE / "film_auto.json").read_text()):
        w = works[o["q"]]
        if w["q"] not in done and (norm(names(w)[0]), year(w)[0]) not in WRONG and not BANNED & {norm(names(w)[0]), norm(o["track"]["title"])}: rows.append((w, o["track"], False, o["by_composer"]))
    def points(r): return fame(r[0]) + r[1]["rank"] / 420_000 + .55 * r[2]
    out, ids, tunes, sagas, count = [], set(), set(), C.Counter(), C.Counter()
    for kind, target in TARGET.items():
        pool = sorted((r for r in rows if r[0]["kind"] == kind), key=points, reverse=True)
        def take(pool, wanted):
            got = []
            for w, track, hand, comp in pool:
                if len(got) >= wanted: break
                e = entry(w, track, hand, comp)
                if not e or e["id"] in ids or (norm(e["song"]), norm(e["artist"])) in tunes or not hand and sagas[e["saga"]] >= PER_SAGA: continue
                ids.add(e["id"]); tunes.add((norm(e["song"]), norm(e["artist"]))); sagas[e["saga"]] += 1; got.append((points((w, track, hand, comp)), e))
            return got
        fr = [r for r in pool if r[0]["french"]]
        french = take(fr, round(target * FRENCH)); others = take([r for r in pool if r not in fr], target - len(french))
        ranked = [e for _, e in sorted(french + others, key=lambda x: -x[0])]
        for i, e in enumerate(ranked):
            e["tier"] = next(t for t, limit in ((1, .19), (2, .42), (3, .66), (4, 1 - NICHE), (5, 2)) if i / len(ranked) < limit); out.append(e)
        print(kind, len(ranked), "of which French", len(french))
    (HERE.parent / "data" / "films.json").write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
    print(len(out), "decades", sorted(C.Counter(e["year"] // 10 * 10 for e in out).items()))
    for m in missing: print("MISSING", " | ".join(map(str, m)))

if __name__ == "__main__": main()

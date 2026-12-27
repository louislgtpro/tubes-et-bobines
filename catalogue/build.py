"""Step 4: assemble ../data/tracks.json from the dated candidates.
usage: python3 build.py <cache_dir> [output file]"""
import collections as C, json, pathlib, re, sys
from candidates import NICHE, TARGET
from collect import CACHE, get
from names import *
from years import ambiguous, cands, debut, read, resolve

extra = {"d": read("y_deezer.json"), "s": read("y_mb_single.json"), "r": read("y_mb_rec.json")}
debut(extra)
seen, stats, out, doubts = C.defaultdict(list), C.Counter(), [], []

RENAMED = {"Sananda Maitreya": "Terence Trent D'Arby", "Ms. Lauryn Hill": "Lauryn Hill", "Alice DJ": "Alice Deejay", "Yusuf / Cat Stevens": "Cat Stevens", "JAY Z": "JAY-Z"}
# Two recordings of the same title by the same artist ("Dave Brubeck" / "The Dave Brubeck Quartet"): only the better known one counts.
STYLE = {"natasha st pier": "french", "tina arena": "french", "worlds apart": "french", "2 be 3": "french", "my heart will go on": "pop"}  # artist or title filed wrongly by the playlists
for c in cands: c["style"] = STYLE.get(norm(c["artist"])) or STYLE.get(norm(c["title"])) or c["style"]
best = {}
for c in sorted(cands, key=lambda c: -c["score"]):
    artist, title = c["key"].split("|"); c["double"] = any(a.startswith(artist) or artist.startswith(a) for a in best.get(title, []))
    best.setdefault(title, []).append(artist)

def credits(c):
    t = get(f"https://api.deezer.com/track/{c['id']}", .12); names, feats = [], []
    for p in t.get("contributors", []): (feats if p.get("role") == "Featured" else names).append(p["name"])
    feats = [f for f in feats if not any(norm(f) != norm(o) and norm(o).startswith(norm(f)) for o in feats)]
    names = names or [c["artist"]]
    if key_artist(names[0]) != c["key"].split("|")[0]: names = [c["artist"]] + [n for n in names if n != c["artist"]]
    names = list(dict.fromkeys(RENAMED.get(n, n) for n in names))
    inside = lambda n, others: any(o != n and re.search(rf"\b{re.escape(norm(n))}\b", norm(o)) for o in others)  # "Macklemore" inside "Macklemore & Ryan Lewis"
    names = [n for i, n in enumerate(names) if not inside(n, names)]; feats = [f for f in feats if f not in names and not inside(f, names)]
    return t, " & ".join(names[:3]) + (" feat. " + " & ".join(feats[:2]) if feats else ""), {norm(n) for n in names + feats}

def usable(c, sure):
    """(entry, None) if the track is playable and dated with enough certainty"""
    if c["double"] or re.search(r"covers|karaoke|tribute", c["artist"], re.I): return None
    y, n, votes = resolve(c, extra)
    if n < 2 if sure else n != 1: return None
    if not y or not 1960 <= y <= 2026: return None
    if re.search(r"colors show|nouvelle [ée]cole|bzrp|^trois nuits par semaine|patadas de ahogado|\(master\)|\(\d\d-\d\d-\d\d\)", c["title"], re.I): return None
    t, artist, people = credits(c)
    if not t.get("preview") or t.get("duration", 0) < 60: return None
    title = key_title(c["title"])
    if any(people & other for other in seen[title]): return None
    seen[title].append(people); stats["2 or more sources" if n >= 2 else "1 strong source"] += 1
    return dict(id=c["id"], artist=artist, title=c["title"], year=y, style=c["style"])

def worth(c):
    y, _, votes = resolve(c, extra)
    return 2 * bool(y and ambiguous(y, votes)) - c["score"]  # album in December, single in January: kept only if very well known

for style, target in TARGET.items():
    niche_n = round(target * NICHE)
    for niche in (True, False):  # missing lesser-known tracks are replaced with mainstream ones
        wanted = niche_n if niche else target - found
        pool = sorted((c for c in cands if c["style"] == style and c["niche"] == niche), key=worth); picked = []
        for sure in (True, False):
            for c in pool:
                if len(picked) >= wanted: break
                e = usable(c, sure)
                if e: picked.append((c["score"], e, c))
        found = len(picked); picked.sort(key=lambda x: -x[0])
        for i, (_, e, c) in enumerate(picked):
            e["tier"] = 5 if niche else next(t for t, limit in ((1, .22), (2, .49), (3, .76), (4, 2)) if i / len(picked) < limit)
            out.append(e); stats["fr"] += c["isrc"][0][:2] == "FR"
        print(style, "niche" if niche else "main", len(picked), "/", wanted)

rows = ",\n".join(json.dumps(e, ensure_ascii=False) for e in out)
(pathlib.Path(sys.argv[2]) if sys.argv[2:] else pathlib.Path(__file__).parent.parent / "data" / "tracks.json").write_text("[\n" + rows + "\n]\n")
print(len(out), "tracks", dict(stats)); print("decades", sorted(C.Counter(e["year"] // 10 * 10 for e in out).items()))
for s in TARGET: print(s, sorted(C.Counter(e["year"] // 10 * 10 for e in out if e["style"] == s).items()))

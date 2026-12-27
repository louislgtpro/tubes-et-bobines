"""Levels, step 2: put every track, film and series in a tier from 1 (everybody knows it) to 5 (niche), the same tiers for all styles.
usage: python3 levels.py <cache_dir>   (after levels_sources.py; rewrites "tier" and "fr" in ../data/tracks.json, ../data/films.json, ../data/images.json and ../data/videos.json)
       python3 levels.py               (without a cache: re-ranks from signals.json)

An easy song was a hit when released AND is still played today. Two scores between 0 and 1:
  today   : how many different French people put it in their blind test, party, wedding or karaoke playlists (the most important),
            then Spotify plays in France and worldwide, compared with tracks of the same decade
  release : sales in France (yearly charts, all-time best sellers, number ones) and the American chart"""
import bisect, collections as C, json, math, pathlib, re, sys

HERE = pathlib.Path(__file__).parent
CACHE = pathlib.Path(sys.argv[1]) if sys.argv[1:] else None
load = lambda name: json.loads((HERE.parent / "data" / name).read_text())
TODAY = 2026
SIZES = (520, 950, 1500, 1800)                    # tracks per tier; the rest is in tier 5
FILM_SHARES = (.13, .32, .58, .82)                # the same, as proportions, for films and series

def signals():
    """Collects the clues for each track of the catalogue -> measure(artist, title) = [playlists, of which blind test, world plays, daily plays, plays in France, FR sales, Billboard, Top 2000, Deezer rank]"""
    import candidates
    from names import SPLIT, clean_title, key_artist, key_title, norm
    read = lambda name: json.loads((CACHE / name).read_text())
    people = lambda a: {norm(p).replace(" ", "") for p in SPLIT.split(a) if p and norm(p)}
    akin = lambda a, b: bool(a & b) or any(len(x) > 4 and len(y) > 4 and (x in y or y in x) for x in a for y in b)
    index = C.defaultdict(list)                  # title -> [(artists, source, value)]
    def add(title, artist, source, value):
        t = clean_title(title)
        if t and key_title(t): index[key_title(t)].append((people(artist), source, value))
    for kind, who, query, _, tid, title, artist, rank in read("party.json"):
        if "tiktok" not in query: add(title, artist, kind, (who, "blind" in query)); add(title, artist, "rank", rank)
    sales = read("sales.json")
    last = C.Counter()
    for y, n, *_ in sales: last[y] = max(last[y], n)
    for y, n, artist, title in sales:
        for part in title.split("/"): add(part.strip(" ."), artist, "sales", 1 if y == 0 else 1 - .6 * (n - 1) / 100 if n <= 100 else .35)
    s = read("streams.json")
    for a, t, _, _, total in s["fr"]: add(t, a, "fr", total)
    for a, t, total, daily in s["world"]: add(t, a, "world", total); add(t, a, "daily", daily)
    for k, e in candidates.charts().items():
        a, t = k.split("|"); peak = e.get("bb_peak", 999)
        if "fr" in e: index[t].append(({a}, "sales", 1))
        if peak < 999: index[t].append(({a}, "bb", 1 if peak == 1 else .85 if peak <= 5 else .7 if peak <= 10 else .5 if peak <= 40 else .25))
        if "top_n" in e: index[t].append(({a}, "top", e["top_n"]))
    def measure(artist, title, kinds=("song",)):
        who, party, blind, best = people(artist), set(), set(), C.Counter()
        for names, source, value in index.get(key_title(title), ()):
            if not akin(who, names): continue
            if source in ("song", "screen"):
                if source in kinds: party.add(value[0]); blind.update([value[0]] if value[1] else [])
            else: best[source] = max(best[source], value)
        return [len(party), len(blind), round(best["world"]), best["daily"], best["fr"], round(best["sales"], 2), best["bb"], best["top"], best["rank"]]
    return measure

def share(values):
    """Position of a value among the others, between 0 and 1"""
    order = sorted(values)
    return lambda v: bisect.bisect_left(order, v) / max(1, len(order) - 1)

def scores(tracks, known):
    decade = lambda t: t["year"] // 10
    by = C.defaultdict(list)
    for t in tracks: by[decade(t)].append(known[str(t["id"])])
    place = {d: [share([s[i] for s in l]) for i in (2, 3, 8)] for d, l in by.items()}
    out = {}
    for t in tracks:
        party, blind, world, daily, fr, sales, bb, top, rank = known[str(t["id"])]
        crowd = min(1, math.log1p(party + 1.5 * blind) / math.log1p(300))
        p = place[decade(t)]
        streams = max(.6 * p[0](world) + .4 * p[1](daily) if world else 0, .8 * p[2](rank), min(1, fr / 6e7))
        today = .8 * crowd + .2 * streams + (.03 if top > 15 else 0)
        release = max(sales, .8 * bb, .55 if fr > 5e7 else 0, .75 * crowd)   # some years are missing from the charts: a track everybody plays must have done well
        score = .8 * today + .2 * release
        age = TODAY - t["year"]
        if age < 3: score = min(score, .5 if age == 2 else .42)        # too recent to have lasted: never easy
        out[t["id"]] = (round(score, 4), round(today, 3), round(release, 3))
    return out

def tiers(ranked, limits):
    """ranked: from best known to least known; limits: last rank of each tier"""
    for i, t in enumerate(ranked): t["tier"] = next((n for n, limit in enumerate(limits, 1) if i < limit), 5)

def main():
    store = HERE / "signals.json"
    tracks, films = load("tracks.json"), load("films.json")
    if CACHE:
        from collect import get
        from film_build import ALLW
        from film_images import ident
        measure = signals(); known = {"tracks": {}, "films": {}, "works": {}, "fr": []}
        for t in tracks:
            known["tracks"][str(t["id"])] = measure(t["artist"], t["title"])
            if get(f"https://api.deezer.com/track/{t['id']}", .12).get("isrc", "")[:2] in ("FR", "BE", "CH"): known["fr"].append(t["id"])
        for f in films: known["films"][str(f["id"])] = measure(" & ".join([f["artist"], *f["by"]]), f["song"], ("song", "screen"))
        seen = json.loads((CACHE / "screens.json").read_text())
        for w in ALLW:
            if w["q"] in seen: known["works"][ident(w)] = [w["kind"], w["views"], w["links"], *seen[w["q"]], int(w["french"])]
        store.write_text("{" + ",\n".join(f"{json.dumps(k)}: " + ("{\n" + ",\n".join(f"{json.dumps(i)}: {json.dumps(x)}" for i, x in v.items()) + "}" if isinstance(v, dict) else json.dumps(v)) for k, v in known.items()) + "}\n")
    known = json.loads(store.read_text()); french = set(known["fr"])
    sc = scores(tracks, known["tracks"])
    for t in tracks: t.pop("fr", None); t.update({"fr": True} if t["id"] in french else {})
    tiers(sorted(tracks, key=lambda t: -sc[t["id"]][0]), [sum(SIZES[:n]) for n in range(1, 5)])
    write("tracks.json", tracks)
    # Films and series: how many people have seen them (TMDB votes, French admissions) and how many still look them up (French Wikipedia).
    # French films are compared among themselves for votes, which come from all over the world. Music: mostly how well known the tune itself is.
    works = known["works"]; place = {}
    for kind in ("film", "series"):
        for fr in (0, 1):
            group = [v for v in works.values() if v[0] == kind and v[5] == fr]; place[kind, fr] = [share([min(v[i], 350) if i == 1 else v[i] for v in group]) for i in (1, 2, 3)]
    def fame(i, y):
        if i not in works: return .5
        kind, views, links, votes, entries, fr = works[i]; p = place[kind, fr]
        note = (.5 * p[0](min(views, 350)) + .15 * p[1](links) + .35 * p[2](votes) if fr else .3 * p[0](min(views, 350)) + .15 * p[1](links) + .55 * p[2](votes)) + .1 * (entries > 0)
        return min(note, .85) if y >= TODAY - 1 else note
    def tune(f):
        party, blind = known["films"][str(f["id"])][:2]; w = by_title.get((f["title"], f["year"]))
        return .65 * min(1, math.log1p(party + blind) / math.log1p(120)) + .35 * (fame(w, f["year"]) if w else .5)
    pictures = load("images.json"); videos = load("videos.json")
    by_title = {(p["title"], p["year"]): "i" + p["id"][1:] for p in pictures + videos}
    for name, rows, note in (("films.json", films, tune), ("images.json", pictures, lambda p: fame(p["id"], p["year"])), ("videos.json", videos, lambda v: fame("i" + v["id"][1:], v["year"]))):
        for kind in ("film", "series"):
            ranked = sorted((r for r in rows if r["kind"] == kind), key=note, reverse=True); tiers(ranked, [x * len(ranked) for x in FILM_SHARES])
            if name == "images.json" and ranked: floors = [note(ranked[int(x * len(ranked)) - 1]) for x in FILM_SHARES]
            if name == "videos.json" and kind == "film":  # a film keeps the same level as an image and as a video
                for r in ranked: r["tier"] = next((n for n, floor in enumerate(floors, 1) if note(r) >= floor), 5)
        write(name, rows)

def write(name, rows): (HERE.parent / "data" / name).write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n")

if __name__ == "__main__": main()

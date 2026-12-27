"""Step 6: a single genre per track. Splits the six initial styles and adds the genres collected separately.
usage: python3 genres.py <cache_dir> albums     download the Deezer album genre of each track
       python3 genres.py <cache_dir>            rewrite ../data/tracks.json (genre_fixes.txt settles cases by hand)"""
import collections as C, concurrent.futures as cf, json, pathlib, re, sys, urllib.parse
from collect import CACHE, Q, get
from names import *
from years import MANUAL

HERE = pathlib.Path(__file__).parent
load = lambda f: json.loads(f.read_text())
BASE, EXTRA = CACHE / "tracks_6_styles.json", CACHE / "genres" / "tracks.json"
D = "60s 70s 80s 90s 2000s 2010s 2020s".split()
PLAYLISTS = {  # playlist searches that define each genre
 "pop": [f"pop hits {d}" for d in D] + ["tubes internationaux", "années 80 international", "années 90 international", "synthpop 80s", "one hit wonders", "indie pop", "power ballads", "hits 2024", "hits 2025", "hits 2026", "new wave 80s"],
 "rock": [f"rock {d}" for d in D] + ["classic rock", "rock classics", "britpop", "indie rock", "grunge 90s", "alternative rock", "punk rock classics", "rock legends", "college rock", "psychedelic rock"],
 "rap": Q["rap"],
 "funk": ["funk", "funk classics", "p-funk", "funk 70s", "funk 80s", "groove funk", "funky groove", "jazz funk", "modern funk", "rare groove", "boogie funk 80", "acid jazz", "funk 2010s"],
 "disco": ["disco", "disco classics", "disco hits", "disco 70s", "disco 80s", "nu disco", "italo disco", "années 70 disco", "soirée disco", "disco house"],
 "electro": ["french touch", "electro", "techno classics", "electronica", "trip hop", "drum and bass classics", "synthwave", "big beat", "electro 2000s", "melodic techno", "trance classics", "electronic classics 80s"],
 "house": ["house classics", "deep house", "chicago house", "tech house", "house 90s", "tropical house", "afro house", "uk garage", "electro house"],
 "dance": ["eurodance 90", "dance 90s", "EDM hits", "club hits 2000s", "dance hits 2010s", "dance hits 2020s", "dance 2000", "dance 2024", "festival edm", "dance machine"],
 "soul": ["soul classics", "motown", "northern soul", "neo soul", "soul 60s", "soul 70s", "stax", "modern soul", "quiet storm", "soul ballads", "soul 2010s", "soul 80s", "deep soul", "soul", "retro soul", "rhythm and blues 60s"],
 **{g: Q[g] for g in ("blues", "jazz", "metal", "reggae", "latino", "folk")},
}
SPLIT = {  # possible genres for each initial style; French pop stays whole
 "pop": ("pop", "rock", "metal", "folk", "blues", "reggae", "latino", "soul", "disco"), "funk": ("funk", "disco", "reggae", "latino", "soul", "pop"),
 "electro": ("electro", "house", "dance", "latino"), "soul": ("soul", "blues", "jazz", "folk", "reggae", "latino", "pop", "rock"), "rap": ("rap", "latino", "reggae"), "french": ("french",),
}
ALBUM = {"Pop": "pop", "Pop internationale": "pop", "Rock": "rock", "Hard Rock": "metal", "Metal": "metal", "Rap/Hip Hop": "rap", "R&B": "soul", "Soul & Funk": "soul", "Disco": "disco", "Blues": "blues", "Jazz": "jazz",
         "Reggae": "reggae", "Dancehall/Ragga": "reggae", "Ska": "reggae", "Dub": "reggae", "Latino": "latino", "Latin Music": "latino", "Reggaeton": "latino", "Salsa": "latino", "Country": "folk", "Folk": "folk", "Singer & Songwriter": "folk",
         "Electro": "electro", "Dance": "dance", "Techno/House": "house"}

def votes():
    lists, v = C.defaultdict(set), C.defaultdict(C.Counter)
    for q in {q for qs in PLAYLISTS.values() for q in qs}:
        r = get("https://api.deezer.com/search/playlist?limit=60&q=" + urllib.parse.quote(q), .13)
        for p in [p for p in r.get("data", []) if 20 <= p["nb_tracks"] <= 400][:28]: lists[p["id"]].add(q)
    for i, qs in lists.items():
        seen = set()
        for t in get(f"https://api.deezer.com/playlist/{i}/tracks?limit=400", .13).get("data", []):
            c = t.get("artist") and clean_title(t["title"]); k = c and key(t["artist"]["name"], c)
            if k and k not in seen:
                seen.add(k)
                for q in qs: v[k][q] += 1
    return v

def added():
    """Classics from genre_additions.txt: the most played original version on Deezer."""
    wanted, style = [], None
    for l in (HERE / "lists" / "genre_additions.txt").read_text().splitlines():
        if l.startswith("["): style = l.strip("[]")
        elif l and l[0] != "#": wanted.append((*l.split(" | "), style))
    def one(w):
        a, t, y, style = w
        hits = [r for r in get("https://api.deezer.com/search?limit=50&q=" + urllib.parse.quote(f"{a} {t}"), .12).get("data", []) if r.get("preview") and r.get("readable") and (c := clean_title(r["title"])) and key(r["artist"]["name"], c) == key(a, t)]
        if not hits: print("not found:", a, t)
        return hits and {"id": max(hits, key=lambda r: r["rank"])["id"], "artist": a, "title": t, "year": int(y), "style": style, "tier": 0, "sure": True}
    with cf.ThreadPoolExecutor(6) as p: return [t for t in p.map(one, wanted) if t]

def tracks():
    if not BASE.exists(): BASE.write_text((HERE.parent / "data" / "tracks.json").read_text())
    base, extra = load(BASE), load(EXTRA) if EXTRA.exists() else []
    extra = added() + extra  # for duplicates, the year given by hand wins
    known, ids = {key(t["artist"], t["title"]) for t in base}, {t["id"] for t in base}
    extra = [t for t in extra if t["id"] not in ids and key(t["artist"], t["title"]) not in known]
    extra = list({key(t["artist"], t["title"]): t for t in reversed(extra)}.values())
    # Years settled by hand apply to all; tracks from before 1960 are dropped.
    return [[u for t in l if (u := {**t, "year": MANUAL.get(key(t["artist"], t["title"]), t["year"])})["year"] >= 1960] for l in (base, extra)]

def album(t):
    a = get(f"https://api.deezer.com/track/{t['id']}", .12).get("album", {}).get("id")
    return [g["name"] for g in get(f"https://api.deezer.com/album/{a}", .12).get("genres", {}).get("data", [])] if a else []

def choose():
    base, extra = tracks(); v = votes(); total, usual = C.Counter(), C.defaultdict(C.Counter)
    for k, x in v.items():
        for q, n in x.items(): total[q] += n; usual[k.split("|")[0]][q] += n
    def share(x):
        a = {g: sum(x.get(q, 0) / total[q] for q in qs if total[q]) / len(qs) for g, qs in PLAYLISTS.items()}; s = sum(a.values()) or 1
        return {g: n / s for g, n in a.items()}
    rules = [[p.strip() for p in l.split("|")] for l in (HERE / "lists" / "genre_fixes.txt").read_text().splitlines() if l.strip() and l[0] != "#"]
    fixes = {key(r[0], r[1]) if len(r) == 3 else key_artist(r[0]): r[-1] for r in rules}  # "artist | genre" or "artist | title | genre"
    out = []
    for t in base + extra:
        k = key(t["artist"], t["title"]); own, artist = share(v.get(k, {})), share(usual[k.split("|")[0]]); told = {ALBUM.get(g) for g in album(t)}
        w = {g: own[g] + .7 * artist[g] + .35 * (g in told) for g in (SPLIT.get(t["style"]) or [t["style"], *[g for g in PLAYLISTS if g != t["style"]]])} if t["style"] != "french" else {"french": 1}
        best = sorted(w, key=w.get, reverse=True)
        forced = t["style"] if t.get("sure") else None if t["style"] == "french" and k not in fixes else fixes.get(k) or fixes.get(k.split("|")[0])
        out.append({**t, "style": forced or best[0], "from": t["style"], "margin": 9 if forced else w[best[0]] - (w[best[1]] if best[1:] else 0), "second": best[1] if best[1:] else None, "extra": t not in base})
    return out

if __name__ == "__main__":
    if sys.argv[2:] == ["albums"]:
        base, extra = tracks()
        with cf.ThreadPoolExecutor(6) as p: found = list(p.map(album, base + extra))
        print(len(found), "albums", C.Counter(g for l in found for g in l).most_common(60))
        sys.exit()
    out = choose(); score = {}
    for c in load(CACHE / "genres" / "candidates.json") + load(CACHE / "candidates.json"): score[c["id"]] = c["score"]
    final = []
    place = lambda l, f: {t["id"]: i / len(l) for i, t in enumerate(sorted(l, key=f))}
    for g in PLAYLISTS.keys() | {"french"}:  # popularity is recomputed within each genre: half playlists and charts, half Deezer plays
        l = [t for t in out if t["style"] == g]; played = place(l, lambda t: get(f"https://api.deezer.com/track/{t['id']}", .12).get("rank", 0)); cited = {**played, **place([t for t in l if t["id"] in score], lambda t: score[t["id"]])}
        l.sort(key=lambda t: (.5 if t["tier"] == 5 else 0) - cited[t["id"]] - played[t["id"]]); main = len(l) - round(.15 * len(l))
        for i, t in enumerate(l): final.append({**{f: t[f] for f in ("id", "artist", "title", "year", "style")}, "tier": 5 if i >= main else next(n for n, limit in ((1, .22), (2, .49), (3, .76), (4, 2)) if i / main < limit)})
    (HERE.parent / "data" / "tracks.json").write_text("[\n" + ",\n".join(json.dumps(t, ensure_ascii=False) for t in final) + "\n]\n")
    for g in PLAYLISTS.keys() | {"french"}: print(g, sum(t["style"] == g for t in final), sorted(C.Counter(t["year"] // 10 * 10 for t in final if t["style"] == g).items()))

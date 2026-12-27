"""Films and series, step 2: find the music of each work on Deezer.
usage: python3 film_music.py <cache_dir> [number of films] [number of series]"""
import collections as C, concurrent.futures as cf, difflib, json, pathlib, re, sys, urllib.parse
from collect import CACHE, get
from films import fame
from names import norm

ALLW = json.loads((CACHE / "films.json").read_text())
FAKE = re.compile(r"karaok|tribute|made famous|originally|cover|lullab|music box|8[- ]?bit|\blofi\b|lo-fi|ringtone|piano version|in the style|remix|trap version|epic version|hardstyle|"
                  r"imperial orchestra|cinematique|movie sounds|greatest tv|soundtrack orchestra|tv sounds|film scores? (guild|orch)|hollywood (studio|session|film)|video game|game soundtrack", re.I)
# Words allowed around the name of the work in an album title: any other word ("IV", "Origins") means another work.
AROUND = set("""original originale originales motion picture film movie score scores soundtrack soundtracks sound track bande bof bo ost music musique musiques from the of du de la le les et and by
 inspired composed composee par complete deluxe edition expanded extended anniversary remastered remaster version special collector recording recordings songs feature television tv tele series serie
 season saison netflix hbo amazon prime apple a an an series vol volume pt part selections cast highlights theme main title generique album official officielle officiel intégrale integrale d un une
 limited fox disney marvel studios suite 1 2 3 i ii bonus tracks ep single music's highlights amc bbc showtime starz mgm warner bros paramount""".split())

def names(w):
    """Titles the work may appear under, from most to least common"""
    return list(dict.fromkeys(re.sub(r"\s*\((film|série|tv|movie|\d{4})[^)]*\)", "", n) for n in [w.get("fr"), w.get("en"), *w["alt"]] if n))

ALLW = [w for w in ALLW if names(w)]

def search(kind, q, limit=15): return get(f"https://api.deezer.com/search/{kind}?limit={limit}&q=" + urllib.parse.quote(q), .12).get("data", [])

def same(a, b): return bool(a and b) and (a == b or difflib.SequenceMatcher(None, a, b).ratio() > .86)
def artist_ok(a, b): return same(a, b) or min(len(a), len(b)) > 3 and (a in b or b in a)
def song_ok(found, wanted):
    f, w = norm(re.sub(r"[(\[].*?[)\]]", "", found)) or norm(found), norm(re.sub(r"[(\[].*?[)\]]", "", wanted)) or norm(wanted)
    return same(f, w) or min(len(f), len(w)) > 5 and (f.startswith(w) or w.startswith(f)) or len(w) > 5 and w in norm(found)

def curated(line):
    title, year, artist, song = line[:4]
    found = search("track", f'artist:"{artist}" track:"{song}"') + search("track", f"{artist} {re.sub(r'[()]', ' ', song)}")
    found = [t for t in found if (len(line) > 4 or not FAKE.search(t["title"] + " " + t["album"]["title"] + " " + t["artist"]["name"])) and not re.search(r"\blive\b", t["title"], re.I)
             and artist_ok(norm(t["artist"]["name"]), norm(artist)) and song_ok(t["title"], song) and t.get("preview")]
    return max(found, key=lambda t: t["rank"], default=None)

def sequel(title):
    """Sequel number in a title ("Predator 2"), ignoring volumes and seasons"""
    return set(re.findall(r"(?<![\d.])[2-9](?!\d)|\b(?:II|III|IV)\b", re.sub(r"\b(?:vol(?:ume)?|season|saison|disc|cd)\b\W*\w+", "", title, flags=re.I)))

def album_for(w):
    people = [norm(c) for c in w["composers"]]
    seen = {}
    forms = [n for n in names(w)[:5]]
    for n in dict.fromkeys(forms[:3]):
        for q in (f"{n} soundtrack", *([f"{n} {w['composers'][0]}"] if people else []), *([f"{n} bande originale"] if "Q142" in w["countries"] else [])):
            for a in search("album", q, 12): seen[a["id"]] = a
    good = []
    for a in seen.values():
        t, who = norm(a["title"]), norm(a["artist"]["name"])
        if FAKE.search(a["title"] + " " + a["artist"]["name"]): continue
        hit = next((n for n in map(norm, forms) if n and re.search(rf"(^| ){re.escape(n)}( |$)", t)), None)
        if not hit or sequel(a["title"]) and not any(sequel(n) for n in names(w)): continue
        rest = set(t.replace(hit, " ", 1).split()) - AROUND - set(" ".join(people).split()) - {str(w["year"])}
        if rest: continue
        composer = any(artist_ok(who, p) for p in people)
        various = bool(re.search(r"various|multi interpr|original soundtrack|cast|soundtrack", who))
        marked = bool(re.search(r"soundtrack|bande originale|\bbof?\b|\bost\b|music from|motion picture|score", t))
        if composer or various and marked or marked and not people: good.append((composer, a))
    return good

def auto(w):
    people, best = [norm(c) for c in w["composers"]], []
    for composer, a in album_for(w)[:5]:
        for t in get(f"https://api.deezer.com/album/{a['id']}/tracks?limit=60", .12).get("data", []):
            if not t.get("preview") or t["duration"] < 45 or FAKE.search(t["title"]) or re.search(r"\blive\b|dialog|interlude|score suite.*demo", t["title"], re.I): continue
            who = norm(t["artist"]["name"])
            best.append((t["rank"], dict(t, album=dict(a)), any(artist_ok(who, p) for p in people)))
    return max(best, key=lambda x: x[0], default=None)

if __name__ == "__main__":
    want = {"film": int(sys.argv[2]) if len(sys.argv) > 2 else 1700, "series": int(sys.argv[3]) if len(sys.argv) > 3 else 450}
    ranked = {k: sorted((w for w in ALLW if w["kind"] == k), key=fame, reverse=True) for k in want}
    lines = [[p.strip() for p in l.split("|")] for l in (pathlib.Path(__file__).parent / "lists" / "film_songs.txt").read_text().splitlines() if l.strip() and l[0] != "#"]
    with cf.ThreadPoolExecutor(8) as pool:
        out = [dict(line=l, track=r) for l, r in zip(lines, pool.map(curated, lines))]
        (CACHE / "film_curated.json").write_text(json.dumps(out, ensure_ascii=False)); print("hand-picked:", sum(bool(o["track"]) for o in out), "/", len(out), flush=True)
        done = {(norm(o["line"][0]), int(o["line"][1]) + d) for o in out if o["track"] for d in (-1, 0, 1)}  # already picked by hand
        todo = [w for k, n in want.items() for i, w in enumerate(ranked[k]) if (i < n or w["french"] and i < 1.9 * n) and not any((norm(t), w["year"]) in done for t in names(w))]
        res = []
        for i, (w, r) in enumerate(zip(todo, pool.map(auto, todo))):
            if r: res.append(dict(q=w["q"], track=r[1], by_composer=r[2]))
            if i % 200 == 0: print(i, len(res), flush=True)
    (CACHE / "film_auto.json").write_text(json.dumps(res, ensure_ascii=False)); print("found by album:", len(res), "/", len(todo), flush=True)

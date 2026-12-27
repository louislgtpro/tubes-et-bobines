"""Hits of extra_hits.txt missing from ../data/tracks.json: find on Deezer the version French playlists cite most, otherwise the most played one, and add it.
usage: python3 hits.py <cache_dir>   (re-runnable: a track already present is left as is, unless its line says "replace")"""
import collections as C, concurrent.futures as cf, json, pathlib, urllib.parse
from collect import CACHE, get
from names import *

HERE = pathlib.Path(__file__).parent
people = lambda a: {norm(p).replace(" ", "") for p in SPLIT.split(a) if p and norm(p)}
akin = lambda a, b: bool(a & b) or any(len(x) > 4 and len(y) > 4 and (x in y or y in x) for x in a for y in b)

def main():
    tracks = json.loads((HERE.parent / "data" / "tracks.json").read_text()); taken = {t["id"] for t in tracks}
    ours = C.defaultdict(list)
    for t in tracks: ours[key_title(t["title"])].append(t)
    cited = C.defaultdict(C.Counter)
    for kind, who, q, _, i, title, artist, rank in json.loads((CACHE / "party.json").read_text()):
        c = clean_title(title)
        if c and kind == "song": cited[key_title(c)][i, artist] += 1
    wanted, style = [], None
    for l in (HERE / "lists" / "extra_hits.txt").read_text().splitlines():
        if l.startswith("["): style = l.strip("[]")
        elif l and l[0] != "#": wanted.append((*l.split(" | ")[:3], style, l.endswith("replace")))
    def one(w):
        a, t, y, style, replace = w; who = people(a)
        old = next((o for o in ours[key_title(t)] if akin(who, people(o["artist"]))), None)
        if old and not replace: return None
        ids = [i for (i, artist), n in cited[key_title(t)].most_common() if n > 1 and akin(who, people(artist))][:4]
        for q in (f"{a} {t}", f"{SPLIT.split(a)[0]} {t}"):
            hits = [r for r in get("https://api.deezer.com/search?limit=50&q=" + urllib.parse.quote(q), .12).get("data", []) if akin(who, people(r["artist"]["name"])) and (c := clean_title(r["title"])) and key_title(c) == key_title(t)]
            ids += [r["id"] for r in sorted(hits, key=lambda r: -r["rank"])[:4]]
        for i in dict.fromkeys(ids):
            d = get(f"https://api.deezer.com/track/{i}", .12)
            if d.get("preview") and d.get("duration", 0) >= 60 and i not in taken: return old, dict(id=i, artist=a, title=t, year=int(y), style=style, tier=0)
        print("not found:", a, "|", t); return None
    with cf.ThreadPoolExecutor(6) as p: found = [f for f in p.map(one, wanted) if f]
    for old, new in found:
        if old: tracks[tracks.index(old)] = new
        else: tracks.append(new)
    (HERE.parent / "data" / "tracks.json").write_text("[\n" + ",\n".join(json.dumps(t, ensure_ascii=False) for t in tracks) + "\n]\n")
    print(len(found), "hits added,", len(tracks), "tracks")

if __name__ == "__main__": main()

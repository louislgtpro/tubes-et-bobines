"""Step 2: group the versions of a same title, assign style and popularity, pick the candidates.
usage: python3 candidates.py <cache_dir>"""
import collections as C, json, math, pathlib, random, re, sys
from names import *

TARGET = {"pop": 1250, "funk": 600, "electro": 800, "french": 1050, "rap": 800, "soul": 500,
          "blues": 220, "jazz": 220, "metal": 260, "reggae": 240, "latino": 240, "folk": 260}
NICHE = .16   # share of lesser-known tracks in each style
CACHE = pathlib.Path(sys.argv[1])
load = lambda n: json.loads((CACHE / n).read_text())

def charts():
    """key -> popularity clues and years taken from the official charts"""
    c = C.defaultdict(dict)
    for week in load("bb.json"):
        for r in week["data"]:
            e = c[key(r["artist"], r["song"])]
            e["bb_peak"] = min(e.get("bb_peak", 999), r["peak_position"] or 999)
            e["bb"] = min(e.get("bb", 9999), int(week["date"][:4]))
    link = lambda s: re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s).replace("''", "").strip()
    for line in (CACHE / "top2000.txt").read_text().split("\n"):
        if line.startswith("|[[") or "||" in line and line.startswith("|"):
            cells = [link(x) for x in line[1:].split("||")]
            if len(cells) > 10 and re.fullmatch(r"\d{4}", cells[2]):
                e = c[key(cells[0], cells[1])]
                e["top"] = min(e.get("top", 9999), int(cells[2])); e["top_n"] = sum(x.isdigit() for x in cells[4:])
    for y, text in load("fr_no1.json").items():
        lines = [re.sub(r"<ref.*?(</ref>|/>)", "", l) for l in text.split("\n")]
        for a, b in zip(lines, lines[1:]):
            m = re.search(r"''(.+?)''\s*$", b.strip())
            if m and a.startswith("|") and "''" not in a:
                artist = link(a.lstrip("| ").split("|", 1)[1] if re.match(r"\|\s*(rowspan|style|align)", a) and "|" in a.lstrip("| ") else a.lstrip("| "))
                e = c[key(artist, link(m[1]))]; e["fr"] = min(e.get("fr", 9999), int(y))
    if (CACHE / "wikidata.json").exists():
        for t, a, y, n in load("wikidata.json"):
            e = c[key(a, re.sub(r"\s*\((chanson|song|single|chanson d.*|.* song)\)$", "", t))]
            e["wd"] = min(e.get("wd", 9999), y); e["wd_n"] = max(e.get("wd_n", 0), n)
    return c

def group():
    votes, versions = C.defaultdict(lambda: C.defaultdict(set)), C.defaultdict(dict)
    for style, creator, i, t, a, rank, isrc, ok in load("playlists.json"):
        c = clean_title(t)
        if not c or not ok or key_artist(a) in ("", "variousartists", "multiinterpretes"): continue
        k = key(a, c); votes[k][style].add(creator)
        v = versions[k].setdefault(i, [0, rank, isrc, a, c]); v[0] += 1
    return votes, versions

def main():
    random.seed(2026)
    chart = charts(); votes, versions = group(); pool = C.defaultdict(list)
    # The style depends on the track, but also on where the artist is usually filed.
    usual = C.defaultdict(C.Counter)
    for k, v in votes.items():
        for s, people in v.items(): usual[k.split("|")[0]][s] += len(people)
    for k, v in votes.items():
        n = len(set().union(*v.values()))
        if n < 3: continue
        ch = chart.get(k, {})
        artist = usual[k.split("|")[0]]; everywhere = sum(artist.values()); here = sum(len(c) for c in v.values())
        weight = {s: len(c) / here + .7 * artist[s] / everywhere for s, c in v.items()}
        style = max(weight, key=weight.get)
        # French pop: at least one version recorded in France, Belgium, Switzerland or Canada.
        if style == "french" and not any(x[2][:2] in ("FR", "BE", "CH", "CA", "LU") for x in versions[k].values()):
            style = max((s for s in weight if s != "french"), key=weight.get, default="pop")
        # A title claimed about equally by several styles goes to the more specific of the two.
        if style == "pop":
            other = max((s for s in weight if s != "pop"), key=weight.get, default=None)
            if other and weight[other] >= .8 * weight.get("pop", 0): style = other
        ids = sorted(versions[k].items(), key=lambda x: (-x[1][0], -x[1][1]))
        top = ids[0][1]; rank = max(x[1][1] for x in ids)
        score = (3 * math.log1p(n) + 3 * (rank / 1e6) ** 2 + (1.2 if ch.get("bb_peak", 999) <= 10 else .5 if "bb" in ch else 0)
                 + .8 * min(1, ch.get("top_n", 0) / 15) + 1.2 * ("fr" in ch) + .35 * math.log1p(ch.get("wd_n", 0)))
        pool[style].append(dict(key=k, style=style, score=round(score, 3), n=n, artist=top[3], title=top[4], ids=[i for i, _ in ids[:4]], id=ids[0][0],
                                isrc=[x[2] for _, x in ids[:4]], fr=top[2][:2] == "FR", **{x: ch[x] for x in ("bb", "top", "fr", "wd") if x in ch and x != "fr"}, fr_no1=ch.get("fr")))
    out = []
    for style, l in pool.items():
        l.sort(key=lambda x: -x["score"]); per = C.Counter(); kept = []
        for x in l:
            a = x["key"].split("|")[0]
            if per[a] >= 14 or style == "rap" and x["fr"] and per["#fr"] >= 300: continue
            per[a] += 1; per["#fr"] += x["fr"]; kept.append(x)
        main_n = round(TARGET[style] * (1 - NICHE) * 1.3); niche_n = round(TARGET[style] * NICHE * 2)
        deep = kept[round(main_n * 1.3):][:TARGET[style] * 2]; random.shuffle(deep)
        for x in kept[:main_n]: x["niche"] = False
        for x in deep[:niche_n]: x["niche"] = True
        out += kept[:main_n] + deep[:niche_n]
        print(style, len(l), "->", main_n, "+", len(deep[:niche_n]), "| end of main batch:", kept[min(main_n, len(kept)) - 1]["artist"], "-", kept[min(main_n, len(kept)) - 1]["title"])
    (CACHE / "candidates.json").write_text(json.dumps(out, ensure_ascii=False)); print(len(out), "candidates")
    for f in ("bb", "top", "wd", "fr_no1"): print(f, sum(bool(x.get(f)) for x in out))

if __name__ == "__main__": main()

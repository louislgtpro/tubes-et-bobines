"""Step 3: query MusicBrainz (singles, then recordings) and Deezer to date each candidate.
usage: python3 years.py <cache_dir>"""
import collections as C, concurrent.futures as cf, json, pathlib, re, sys, time, urllib.parse
from collect import CACHE, get
from candidates import charts
from names import *

cands = json.loads((CACHE / "candidates.json").read_text())
lucene = lambda s: re.sub(r'["\\]', " ", s)
year = lambda d: int(d[:4]) if re.match(r"(19[4-9]|20[0-2])\d", d or "") and d != "1970-01-01" else None  # Deezer's empty date
credit = lambda r: "".join(a["name"] + a.get("joinphrase", "") for a in r.get("artist-credit", []))
main_name = lambda a: SPLIT.split(a)[0]

def deezer():
    ids = sorted({i for c in cands for i in c["ids"][:3]}); out = {}
    def one(i):
        r = get(f"https://api.deezer.com/track/{i}", .12)
        out[i] = year(r.get("release_date"))
    with cf.ThreadPoolExecutor(6) as p: list(p.map(one, ids))
    (CACHE / "y_deezer.json").write_text(json.dumps(out)); print("deezer", len(out), flush=True)

def manual():
    lines = (l.split(" | ") for l in (pathlib.Path(__file__).parent / "lists" / "manual_years.txt").read_text().splitlines() if not l.startswith("#"))
    return {key(a, t): int(y) for a, t, y in lines}
MANUAL, CHARTS = manual(), charts()

def resolve(c, extra={}):
    """-> (year, number of independent sources agreeing, sources). Rules tuned on the ~1300 tracks of the Top 2000:
    - a chart (Billboard, French number one) is sometimes a year late: a single vote for all of them, never enough on its own;
    - an ISRC from before 1988 was assigned afterwards with the original year: a source in its own right;
    - Deezer and a more recent ISRC often date the same reissue: a single vote for the two of them;
    - a serious source two years or more older makes the track doubtful (0: to be dropped), unless there are three votes against it;
    - Deezer and the ISRC agreeing is enough for an artist with no confirmed track much older."""
    if c["key"] in MANUAL: return MANUAL[c["key"]], 9, {}
    k = c["key"]; first = lambda *ys: min((y for y in ys if y), default=None)
    isrc = [int(x[5:7]) for x in c["isrc"] if re.match(r"[A-Z]{2}\w{3}\d{7}$", x)]
    isrc = first(*(2000 + y if y <= 26 else 1900 + y for y in isrc))
    votes = {"top": c.get("top"), "wd": c.get("wd"), "mb": first(extra.get("s", {}).get(k), extra.get("r", {}).get(k)), "chart": first(c.get("bb"), c.get("fr_no1")),
             "isrc": isrc if isrc and 1955 <= isrc < 1988 else None, "dz": first(*(extra.get("d", {}).get(str(i)) for i in c["ids"][:3])),
             "isrc_recent": isrc if isrc and isrc >= 1988 else None}
    votes = {s: y for s, y in votes.items() if y}
    count = lambda y: len({"dz" if s == "isrc_recent" else s for s, v in votes.items() if v == y})
    agreed = [y for y in votes.values() if count(y) >= 2]
    if agreed:
        # The majority; on a tie, the Top 2000, then the first release.
        y = min(agreed, key=lambda y: (-count(y), y != votes.get("top"), y))
        older = {s for s, v in votes.items() if v < y - 1 and s in ("top", "wd", "mb", "isrc")}
        return y, 0 if len(older) >= (2 if count(y) >= 3 else 1) else count(y), votes
    y = votes.get("dz")
    since = c.get("since", 0)
    recent = since >= y - 10 and (since < 9999 or c["style"] in ("pop", "french", "rap") or c["style"] == "electro" and y >= 2019) if y else False
    if recent and y >= 2010 and y == votes.get("isrc_recent") and min(votes.values()) == y: return y, 2, votes
    y = min(votes.values(), default=None)
    return y, int(any(votes.get(s) == y for s in ("top", "wd", "mb", "isrc"))) if y else 0, votes

def ambiguous(y, votes): return any(v == y - 1 for v in votes.values())

def debut(extra):
    """First known year of each artist in the charts and Wikidata, stored in "since" (9999: unknown)."""
    known = C.defaultdict(lambda: 9999)
    for k, e in CHARTS.items():
        a = k.split("|")[0]; known[a] = min([known[a]] + [e[s] for s in ("bb", "top", "fr", "wd") if s in e])
    for c in cands: c["since"] = known[c["key"].split("|")[0]]

def save(name, found): (CACHE / name).write_text(json.dumps(found))
def read(name): return json.loads((CACHE / name).read_text()) if (CACHE / name).exists() else {}
def unresolved():
    extra = {"d": read("y_deezer.json"), "s": read("y_mb_single.json"), "r": read("y_mb_rec.json")}
    debut(extra); return [c for c in cands if resolve(c, extra)[1] < 2]

def singles():
    todo, found, stop = sorted(unresolved(), key=lambda c: -c["score"]), read("y_mb_single.json"), time.time() + 2700; print("singles to check", len(todo), flush=True)
    for n in range(0, len(todo), 12):
        if time.time() > stop: break
        q = " OR ".join(f'(releasegroup:"{lucene(c["title"])}" AND artist:"{lucene(main_name(c["artist"]))}")' for c in todo[n:n + 12])
        for r in get("https://musicbrainz.org/ws/2/release-group?fmt=json&limit=100&query=" + urllib.parse.quote(q), 1.1, tries=40).get("release-groups", []):
            y = year(r.get("first-release-date")); t = clean_title(r["title"])
            if y and t and not {"Live", "Compilation", "Remix"} & set(r.get("secondary-types", [])):
                k = key(credit(r), t); found[k] = min(found.get(k, 9999), y)
        if n % 240 == 0: save("y_mb_single.json", found); print("singles", n, len(found), flush=True)
    save("y_mb_single.json", found)

def recordings():
    # Best known first, 45 minutes at most: tracks still doubtful are dropped by build.py.
    todo, found, stop = sorted(unresolved(), key=lambda c: -c["score"]), read("y_mb_rec.json"), time.time() + 1800; print("recordings to check", len(todo), flush=True)
    for n, c in enumerate(todo):
        if time.time() > stop: break
        q = f'recording:"{lucene(c["title"])}" AND artist:"{lucene(main_name(c["artist"]))}"'
        for r in get("https://musicbrainz.org/ws/2/recording?fmt=json&limit=100&query=" + urllib.parse.quote(q), 1.1, tries=40).get("recordings", []):
            y = year(r.get("first-release-date")); t = clean_title(r["title"])
            if y and t and key(credit(r), t) == c["key"]: found[c["key"]] = min(found.get(c["key"], 9999), y)
        if n % 50 == 0: save("y_mb_rec.json", found); print("recordings", n, len(found), flush=True)
    save("y_mb_rec.json", found); print("done", flush=True)

if __name__ == "__main__":
    if "deezer" in sys.argv: deezer()
    else: singles(); recordings()

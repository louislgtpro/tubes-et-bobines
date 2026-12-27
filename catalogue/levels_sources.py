"""Levels, step 1: measure the success of each track when released and its popularity today.
usage: python3 levels_sources.py <cache_dir> [playlists | sales | spotify | screens]   (everything is cached: can be re-run without loss)"""
import collections as C, concurrent.futures as cf, hashlib, html, http.client, json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request
from collect import CACHE, get, lock, slot
from names import clean_title, key, key_artist

HERE = pathlib.Path(__file__).parent
load = lambda name: json.loads((HERE.parent / "data" / name).read_text())
save = lambda name, data: (CACHE / name).write_text(json.dumps(data, ensure_ascii=False))

def raw(url, gap):
    """Web page or PDF, kept on disk; b"" if it does not exist"""
    f = CACHE / "http" / ("p" + hashlib.sha1(url.encode()).hexdigest())
    if f.exists(): return f.read_bytes()
    host = urllib.parse.urlparse(url).netloc
    for attempt in range(4):
        with lock: t = max(time.time(), slot.get(host, 0)); slot[host] = t + gap
        time.sleep(max(0, t - time.time()))
        try: data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (blindtest-builder)"}), timeout=60).read(); break
        except urllib.error.HTTPError as e:
            if e.code in (400, 404): data = b""; break
            time.sleep(5 * 2 ** attempt)
        except (OSError, http.client.HTTPException): time.sleep(5 * 2 ** attempt)
    else: print("giving up", url, flush=True); return b""
    f.write_bytes(data); return data

text = lambda cell: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", cell)).replace("\xa0", " ")).strip()
rows = lambda page: [[text(c) for c in re.findall(r"<t[dh][^>]*>(.*?)(?=</t[dh]>|<t[dh]|$)", r, re.S | re.I)] for r in re.findall(r"<tr[^>]*>(.*?)(?=</tr>|<tr)", page, re.S | re.I)]

# What the French themselves put on at their parties: the best measure of a track everybody recognises.
PARTY = {
 "song": ["blind test", "blindtest", "blind test facile", "blind test soirée", "blind test famille", "blind test français", "blind test chanson française", "blind test international", "blind test musique",
          "blind test rock", "blind test rap", "blind test pop", "blind test disco", "blind test apéro", "blind test tubes", "blind test entre amis", "blind test noel", "blind test rnb", "blind test electro",
          "soirée mariage", "mariage", "karaoké", "karaoke soirée", "soirée années 80", "soirée années 90", "soirée années 2000", "que des tubes", "tubes incontournables", "tubes de l'été", "soirée entre amis",
          "classiques de soirée", "soirée dansante", "apéro entre amis", "anniversaire 40 ans", "anniversaire 50 ans", "années 80", "années 90", "années 2000", "années 2010", "années 70", "années 60", "road trip", "tubes tiktok", "tendances tiktok"]
         + [f"blind test années {d}" for d in ("60", "70", "80", "90", "2000", "2010", "2020")],
 "screen": ["musique de film", "musiques de films", "blind test film", "blind test films", "blind test cinéma", "blind test série", "blind test séries", "blind test disney", "génériques séries", "génériques tv", "générique série",
            "bande originale film", "bo films cultes", "musique films cultes", "bandes originales", "best movie soundtracks", "tv theme songs", "movie themes", "génériques dessins animés", "disney", "film music", "tv series soundtrack", "musiques de séries", "best of soundtracks", "séries netflix"],
}

def playlists():
    pool, out = cf.ThreadPoolExecutor(6), []
    for kind, queries in PARTY.items():
        wanted = {}
        for q in queries:
            found = get("https://api.deezer.com/search/playlist?limit=100&q=" + urllib.parse.quote(q), .13).get("data", [])
            for p in [p for p in found if 15 <= p["nb_tracks"] <= 400][:60]: wanted.setdefault(p["id"], (p["user"]["name"], q))
        print(kind, len(wanted), "playlists", flush=True)
        def one(i): return i, get(f"https://api.deezer.com/playlist/{i}/tracks?limit=400", .13).get("data", [])
        for i, tracks in pool.map(one, wanted):
            for t in tracks:
                if t.get("artist"): out.append([kind, *wanted[i], i, t["id"], t["title"], t["artist"]["name"], t.get("rank", 0)])
    save("party.json", out); print(len(out), "rows", flush=True)

def sales():
    """[year, rank within the year, artist, title]: sales in France, then the all-time total (year 0, rank = position)"""
    out = []
    for y in range(1960, 2001):
        page = raw(f"https://web.archive.org/web/2021id_/http://www.top-france.fr/html/annuel/{y}.htm", 1.5).decode("latin1")
        n = 0
        for r in rows(page):
            r = [c for c in r if c]
            if len(r) >= 3 and re.fullmatch(r"\d{1,3}", r[0]): n += 1; out.append([y, int(r[0]), r[1], r[2]])
        print("top-france", y, n, flush=True)
    for y in range(1999, 2027):
        pdf = raw(f"https://snepmusique.com/pdf/tops_pdf.php?annee={y}&categorie=Top%20Titres%20Annuel", 1); n = 0
        for line in subprocess.run(["pdftotext", "-layout", "-", "-"], input=pdf, capture_output=True).stdout.decode().splitlines() if pdf[:4] == b"%PDF" else []:
            cells = re.split(r"\s{2,}", line.strip())
            if len(cells) >= 3 and re.fullmatch(r"\d{1,3}", cells[0]): n += 1; out.append([y, int(cells[0]), cells[1], cells[2]])
        print("snep", y, n, flush=True)
    for y in range(1955, 2027):
        page = raw(f"https://infodisc.fr/Chanson_Vente_An2.php?NAn={y}", 1).decode("utf8", "replace"); n = 0
        for r in rows(page):
            r = [c for c in r if c]
            if len(r) >= 3 and re.fullmatch(r"\d{1,3}", r[0]): n += 1; out.append([y, int(r[0]), r[1], r[2]])
        print("infodisc", y, n, flush=True)
    for name in ("Tout_Temps", "Depuis_2000"):
        for r in rows(raw(f"https://infodisc.fr/Ventes_Chansons_{name}.php", 1).decode("utf8", "replace")):
            r = [c for c in r if c]
            if len(r) >= 5 and re.fullmatch(r"\d{1,3}", r[0]): out.append([0, int(re.sub(r"\D", "", r[4]) or 0), r[1], r[2]])
    save("sales.json", out); print(len(out), "sales", flush=True)

number = lambda s: int(re.sub(r"\D", "", s) or 0)
def spotify():
    """Total and daily plays of each track worldwide, then the running total of the French weekly charts"""
    fr = []
    for r in rows(raw("https://kworb.net/spotify/country/fr_weekly_totals.html", 1).decode("utf8", "replace")):
        if len(r) >= 7 and " - " in r[0]: a, t = r[0].split(" - ", 1); fr.append([a, t, number(r[1]), number(r[3]), number(r[6])])
    page = raw("https://kworb.net/spotify/artists.html", 1).decode("utf8", "replace")
    known = {}
    for i, name in re.findall(r'href="/spotify/artist/(\w+)_songs.html">(.*?)</a>', page): known.setdefault(key_artist(html.unescape(name)), (i, html.unescape(name)))
    ours = {key_artist(t["artist"]) for t in load("tracks.json")}
    for a, i in re.findall(r'href="\.\./artist/(\w+)\.html">(.*?)</a>', raw("https://kworb.net/spotify/country/fr_weekly_totals.html", 1).decode("utf8", "replace")): known.setdefault(key_artist(html.unescape(i)), (a, html.unescape(i)))
    wanted = [known[a] for a in sorted(ours) if a in known]; print(len(ours), "artists,", len(wanted), "tracked by Kworb", flush=True)
    def one(w):
        page = raw(f"https://kworb.net/spotify/artist/{w[0]}_songs.html", .35).decode("utf8", "replace")
        return [[w[1], r[0].lstrip("* "), number(r[1]), number(r[2])] for r in rows(page) if len(r) >= 3 and number(r[1]) > 200_000 and r[0] not in ("Streams", "Daily")]
    world = []
    with cf.ThreadPoolExecutor(4) as p:
        for n, l in enumerate(p.map(one, wanted), 1):
            world += l
            if n % 100 == 0: print(n, len(world), flush=True)
    save("streams.json", {"fr": fr, "world": world}); print(len(fr), "tracks in France,", len(world), "worldwide", flush=True)

def screens():
    """Films and series: French admissions of the biggest hits and number of votes on TMDB (that many people have seen it) -> screens.json {q: [votes, admissions]}"""
    from film_build import ALLW, names, norm, year
    page = get("https://fr.wikipedia.org/w/api.php?action=parse&prop=wikitext&format=json&redirects=1&page=" + urllib.parse.quote("Liste des plus gros succès du box-office en France"))["parse"]["wikitext"]["*"]
    seen = {}
    for r in page.split("\n|-")[1:]:
        cells = [re.sub(r"<ref.*?(?:/>|</ref>)|\{\{.*?\}\}", "", c) for c in re.split(r"\n\|", r)[1:]]
        if len(cells) < 5: continue
        link = re.search(r"\[\[([^|\]]+)(?:\|([^\]]+))?\]\]", cells[1]); y = re.search(r"(19|20)\d\d", cells[3]); n = re.search(r"\d[\d\s\u202f\xa0]{5,}", cells[4])
        if link and y and n: seen[norm(link[2] or link[1])] = (int(y[0]), int(re.sub(r"\D", "", n[0])))
    ids = json.loads((CACHE / "ids.json").read_text()); head = {"Authorization": f"Bearer {(HERE / 'tmdb.txt').read_text().strip()}"}
    def one(w):
        i = (ids["P4947" if w["kind"] == "film" else "P4983"].get(w["q"]) or [None])[0]
        votes = get(f"https://api.themoviedb.org/3/{'movie' if w['kind'] == 'film' else 'tv'}/{i}", .03, head).get("vote_count", 0) if i else 0
        return w["q"], [votes, next((n for t in names(w) for y, n in [seen.get(norm(t), (0, 0))] if abs(y - year(w)[0]) <= 1), 0)]
    wanted = sorted((w for w in ALLW if names(w) and year(w)[0] >= 1970), key=lambda w: -w["views"])[:3500]
    with cf.ThreadPoolExecutor(8) as p: out = dict(p.map(one, wanted))
    save("screens.json", out); print(len(out), "works,", sum(v[0] > 0 for v in out.values()), "with votes,", sum(v[1] > 0 for v in out.values()), "at the box office", flush=True)

if __name__ == "__main__":
    for step in sys.argv[2:] or ("playlists", "sales", "spotify", "screens"): {"playlists": playlists, "sales": sales, "spotify": spotify, "screens": screens}[step]()

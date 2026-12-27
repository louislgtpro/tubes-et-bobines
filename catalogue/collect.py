"""Step 1: download the raw sources (resumable: everything is cached on disk).
usage: python3 collect.py <cache_dir> [styles…]   (with styles: only their playlists)"""
import concurrent.futures as cf, hashlib, http.client, json, pathlib, sys, threading, time, urllib.error, urllib.parse, urllib.request

CACHE = pathlib.Path(sys.argv[1]); (CACHE / "http").mkdir(parents=True, exist_ok=True)
UA = "blindtest-builder/1.0"
D = ["60s", "70s", "80s", "90s", "2000s", "2010s", "2020s"]
Q = {
 "pop": ["pop rock", "classic rock", "rock classics", "britpop", "new wave 80s", "indie rock", "grunge 90s", "alternative rock", "soft rock",
         "punk rock classics", "hard rock classics", "folk rock", "synthpop 80s", "rock legends", "one hit wonders", "indie pop", "power ballads",
         "tubes internationaux", "années 80 international", "années 90 international", "hits 2024", "hits 2025", "hits 2026", "college rock", "psychedelic rock"]
        + [f"pop hits {d}" for d in D] + [f"rock {d}" for d in D],
 "funk": ["funk", "disco", "funk disco", "funk classics", "disco classics", "disco hits", "groove funk", "boogie funk 80", "nu disco", "disco funk années 80",
          "jazz funk", "p-funk", "acid jazz", "soirée disco", "funky groove", "italo disco", "modern funk", "funk 70s", "disco 70s", "funk 80s", "disco 80s",
          "rare groove", "disco house", "funk 2010s", "funk party", "années 70 disco"],
 "electro": ["house classics", "french touch", "electro", "techno classics", "deep house", "eurodance 90", "dance 90s", "trance classics", "EDM hits",
             "electro house", "drum and bass classics", "electronica", "trip hop", "club hits 2000s", "dance hits 2010s", "dance hits 2020s", "synthwave",
             "big beat", "uk garage", "chicago house", "tech house", "dance 2000", "dance 2024", "festival edm", "house 90s", "electro 2000s", "tropical house",
             "melodic techno", "electronic classics 80s", "dance machine", "afro house"],
 "french": ["variété française", "chanson française", "pop française", "rock français", "yéyé", "tubes français", "nouvelle scène française",
             "top 50 années 80 français", "soirée française", "karaoké français", "chansons françaises cultes", "chanson à texte", "pop française 2020",
             "slows français", "french pop indie", "chanson française 60", "chanson française 70", "nostalgie chanson française", "comédie musicale française",
             "variété française récente", "variété française 2024", "grands classiques français"]
            + [f"variété française {d}" for d in ("60", "70", "80", "90", "2000", "2010", "2020")],
 "rap": ["hip hop classics", "rap us 90s", "rap us 2000", "rap français", "rap français 90", "rap français 2000", "rap français 2010", "rap français 2020",
         "r&b 90s", "r&b 2000s", "rnb classics", "trap hits", "old school hip hop", "west coast rap", "east coast rap", "rnb français", "hip hop 2010s",
         "hip hop 2020s", "new jack swing", "r&b 2010s", "r&b 2020s", "hip hop 80s", "underground hip hop", "rap français classique", "rap us 2024", "southern rap"],
 "soul": ["soul classics", "motown", "northern soul", "blues classics", "jazz classics", "jazz vocal", "neo soul", "soul 60s", "soul 70s", "jazz standards",
          "stax", "soul jazz", "chicago blues", "modern soul", "rhythm and blues 60s", "bossa nova", "quiet storm", "soul ballads", "soul 2010s", "electric blues",
          "blues rock", "soul 80s", "jazz 60s", "deep soul", "blues", "soul", "retro soul"],
 # Genres added later, collected separately (see pipeline.sh)
 "blues": ["blues classics", "chicago blues", "electric blues", "blues rock", "blues", "blues legends", "delta blues", "modern blues", "blues guitar", "texas blues",
           "british blues", "best of blues", "blues 60s", "slow blues"],
 "jazz": ["jazz classics", "jazz vocal", "jazz standards", "soul jazz", "bossa nova", "jazz 60s", "jazz", "swing", "big band", "cool jazz", "crooners", "smooth jazz",
          "jazz français", "jazz manouche", "hard bop", "latin jazz", "jazz fusion", "electro swing"],
 "metal": ["heavy metal classics", "heavy metal", "hard rock", "hard rock classics", "thrash metal", "nu metal", "metal 80s", "metal 90s", "metal 2000s", "metalcore", "glam metal",
           "power metal", "metal hits", "metal 2010s", "hard rock 70s", "metal symphonique"],
 "reggae": ["reggae classics", "reggae", "roots reggae", "dancehall", "ska", "reggae français", "reggae 70s", "reggae 80s", "dancehall 2000", "ragga", "rocksteady",
            "lovers rock reggae", "reggae hits", "modern reggae", "zouk", "ragga dancehall français"],
 "latino": ["latino hits", "reggaeton", "salsa classics", "musica latina", "latin pop", "bachata", "merengue", "latino 2000", "reggaeton classics", "soirée latino", "tubes de l'été latino",
            "latino 90s", "salsa", "latino 2020", "samba brasil", "rumba flamenco"],
 "folk": ["country classics", "country hits", "country 90s", "folk classics", "folk 60s", "americana", "country 2020s", "indie folk", "folk rock", "singer songwriter 70s", "country 70s",
          "country 80s", "country road trip", "folk", "country 2000s", "celtic folk"],
}
lock, slot = threading.Lock(), {}

def get(url, gap=0.0, headers={}, tries=7):
    f = CACHE / "http" / hashlib.sha1(url.encode()).hexdigest()
    if f.exists(): return json.loads(f.read_text())
    host = urllib.parse.urlparse(url).netloc
    for attempt in range(tries):
        with lock:
            t = max(time.time(), slot.get(host, 0)); slot[host] = t + gap
        time.sleep(max(0, t - time.time()))
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA, **headers}), timeout=90)
            d = json.loads(r.read())
            if isinstance(d, dict) and d.get("error"):
                if isinstance(d["error"], dict) and d["error"].get("code") == 800: return {}
                raise OSError(d["error"])
            f.write_text(json.dumps(d)); return d
        except (OSError, ValueError, http.client.HTTPException) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code in (400, 404): return {}
            if host == "musicbrainz.org" and attempt < tries - 1: continue  # global server overloaded: "retry-after: 1"
            time.sleep(max(min(60, 2 * 2 ** attempt), int(getattr(e, "headers", None) and e.headers.get("retry-after") or 0)))
    print("giving up", url[:120], flush=True); return {}

def playlists():
    pool, wanted = cf.ThreadPoolExecutor(6), {}
    for style, qs in Q.items():
        for q in qs:
            r = get("https://api.deezer.com/search/playlist?limit=60&q=" + urllib.parse.quote(q), .13)
            ok = [p for p in r.get("data", []) if 20 <= p["nb_tracks"] <= 400][:28]
            for p in ok: wanted[(p["id"], style)] = p["user"]["name"]
    print(len(wanted), "playlists", flush=True)
    def one(k):
        r = get(f"https://api.deezer.com/playlist/{k[0]}/tracks?limit=400", .13)
        return [[k[1], wanted[k], t["id"], t["title"], t["artist"]["name"], t["rank"], t.get("isrc") or "", bool(t.get("preview"))]
                for t in r.get("data", []) if t.get("artist")]
    rows = [x for l in pool.map(one, wanted) for x in l]
    (CACHE / "playlists.json").write_text(json.dumps(rows)); print(len(rows), "playlist rows", flush=True)

def wikidata():
    out = []
    for y in range(1957, 2027):
        # Songs and singles with performer, publication date and number of Wikipedias (popularity)
        s = f"""SELECT ?s (SAMPLE(?l) AS ?label) (SAMPLE(?pl) AS ?artist) (MIN(YEAR(?d)) AS ?y) (SAMPLE(?n) AS ?links) WHERE {{
          ?s wdt:P577 ?d . FILTER(?d >= "{y}-01-01T00:00:00Z"^^xsd:dateTime && ?d < "{y+1}-01-01T00:00:00Z"^^xsd:dateTime)
          VALUES ?t {{ wd:Q7366 wd:Q134556 wd:Q105543609 wd:Q207628 }} ?s wdt:P31 ?t ; wdt:P175 ?p ; wikibase:sitelinks ?n .
          FILTER(?n > 0) ?s rdfs:label ?l . FILTER(LANG(?l) IN ("fr","en","mul")) ?p rdfs:label ?pl . FILTER(LANG(?pl) IN ("fr","en","mul"))
        }} GROUP BY ?s"""
        r = get("https://query.wikidata.org/sparql?format=json&query=" + urllib.parse.quote(s), 1.5)
        rows = r.get("results", {}).get("bindings", [])
        out += [[b["label"]["value"], b["artist"]["value"], int(b["y"]["value"]), int(b["links"]["value"])] for b in rows if "y" in b and "label" in b and "artist" in b]
        print(y, len(rows), flush=True)
    (CACHE / "wikidata.json").write_text(json.dumps(out)); print(len(out), "wikidata titles", flush=True)

def number_ones_fr():
    out = {}
    for y in range(1960, 2027):
        t = f"Liste des titres musicaux numéro un en France en {y}"
        r = get("https://fr.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=" + urllib.parse.quote(t), .5)
        for p in r.get("query", {}).get("pages", {}).values():
            if "revisions" in p: out[y] = p["revisions"][0]["slots"]["main"]["*"]
    (CACHE / "fr_no1.json").write_text(json.dumps(out)); print(len(out), "years of French number ones", flush=True)

def raw_charts():
    for name, url in (("bb.json", "https://raw.githubusercontent.com/mhollingshead/billboard-hot-100/main/all.json"),
                      ("top2000.txt", "https://nl.wikipedia.org/w/index.php?title=Lijst_van_Radio_2-Top_2000%27s&action=raw")):
        if not (CACHE / name).exists():
            (CACHE / name).write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120).read())

if __name__ == "__main__" and sys.argv[2:]:
    Q = {s: Q[s] for s in sys.argv[2:]}; playlists()
elif __name__ == "__main__":
    ts = [threading.Thread(target=f) for f in (raw_charts, playlists, wikidata, number_ones_fr)]
    [t.start() for t in ts]; [t.join() for t in ts]

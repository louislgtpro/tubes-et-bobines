"""Films and series, step 1: the best known since 1970, based on Wikidata and French Wikipedia page views.
usage: python3 films.py <cache_dir> [film] [series]"""
import collections as C, json, math, pathlib, re, sys, urllib.parse
from collect import CACHE, get
from names import norm

PREFIX = ("PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> "
          "PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX schema: <http://schema.org/> PREFIX skos: <http://www.w3.org/2004/02/skos/core#> ")
HOME = {"Q30": "US", "Q142": "FR", "Q145": "GB"}
KINDS = ("film", "series")

def sparql(query):
    r = get("https://qlever.dev/api/wikidata?query=" + urllib.parse.quote(PREFIX + query), .5, {"Accept": "application/sparql-results+json"})
    return [{k: v["value"].rsplit("/entity/", 1)[-1] for k, v in b.items()} for b in r["results"]["bindings"]]

def entities(ids, props, languages="fr|en"):
    """Wikidata entries, in batches of 50 (API limit), one at a time: 16,000 entries do not fit in memory."""
    ids = sorted(set(ids))
    for i in range(0, len(ids), 50):
        yield from get("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&languages=" + languages + "&sitefilter=frwiki&props=" + props + "&ids=" + "|".join(ids[i:i + 50]), 1.2).get("entities", {}).items()

def people(ids):
    """Usual name of each person: French, otherwise the one shared by all languages ("mul"), otherwise English"""
    saved = CACHE / "people.json"; known = json.loads(saved.read_text()) if saved.exists() else {}
    for i, (q, e) in enumerate(entities(set(ids) - set(known), "labels", "fr|en|mul"), 1):
        l = e.get("labels", {}); known[q] = (l.get("fr") or l.get("mul") or l.get("en") or {}).get("value")
        if i % 50 == 0: saved.write_text(json.dumps(known, ensure_ascii=False))
    saved.write_text(json.dumps(known, ensure_ascii=False)); return known

def claims(e, prop):
    kept = [c for c in e.get("claims", {}).get(prop, []) if c["rank"] != "deprecated" and "datavalue" in c["mainsnak"]]
    return [c["mainsnak"]["datavalue"]["value"] for c in kept]

def fame(w):
    """Read about in France and known worldwide; a recent release is mostly read about because it is showing in cinemas"""
    links = max(w["links"], 40) if w["french"] else w["links"]  # our cult comedies are rarely translated
    return math.log10(w["views"] + 30) + 1.1 * math.log10(links + 1) - .5 * (w["year"] >= 2025)

def works(kind):
    """American, British and French films or series, plus the big hits from elsewhere."""
    found = {}
    if kind == "film":
        base = "?f wdt:P31/wdt:P279* wd:Q11424; wikibase:sitelinks ?s. FILTER(?s >= 6)"
        for b in sparql(f"SELECT ?f (MAX(?s) AS ?n) (MIN(YEAR(?d)) AS ?y) WHERE {{ {base} ?f wdt:P577 ?d }} GROUP BY ?f"):
            if b.get("y"): found[b["f"]] = dict(q=b["f"], kind=kind, links=int(b["n"]), year=int(b["y"]), countries=[])
        for b in sparql(f"SELECT DISTINCT ?f ?v WHERE {{ {base} ?f wdt:P495 ?v }}"):
            if b["f"] in found: found[b["f"]]["countries"].append(b["v"])
    else:
        for b in sparql("""SELECT ?f (MAX(?s) AS ?n) (MIN(YEAR(?d)) AS ?y) (GROUP_CONCAT(DISTINCT STR(?c); separator="|") AS ?v) WHERE {
          VALUES ?t { wd:Q5398426 wd:Q1259759 wd:Q63952888 wd:Q581714 wd:Q117467246 wd:Q526877 wd:Q113671041 } ?f wdt:P31 ?t; wikibase:sitelinks ?s; wdt:P495 ?c. FILTER(?s >= 6)
          { ?f wdt:P580 ?d } UNION { ?f wdt:P577 ?d } } GROUP BY ?f"""):
            if b.get("y"): found[b["f"]] = dict(q=b["f"], kind=kind, links=int(b["n"]), year=int(b["y"]), countries=re.findall(r"Q\d+", b.get("v", "")))
    found = {q: w for q, w in found.items() if 1970 <= w["year"] <= 2026}
    kept = [w for w in found.values() if set(w["countries"]) & set(HOME) and (w["links"] >= 12 or "Q142" in w["countries"]) or w["links"] >= 25]
    byq = {w["q"]: w for w in kept}
    for q, e in entities(byq, "labels|aliases|descriptions|claims|sitelinks"):
        label = lambda l: e.get("labels", {}).get(l, {}).get("value")
        ids = lambda *props: [v["id"] for p in props for v in claims(e, p)]
        wiki = e.get("sitelinks", {}).get("frwiki", {}).get("title")
        byq[q].update(fr=label("fr") or wiki and re.sub(r"\s*\([^)]*\)$", "", wiki), en=label("en"), desc=e.get("descriptions", {}).get("en", {}).get("value", ""), wiki=wiki,
                      alt=[v["text"] for v in claims(e, "P1476")] + [a["value"] for a in e.get("aliases", {}).get("fr", [])], allocine=(claims(e, "P1265") + [None])[0],
                      composers=ids("P86"), directors=ids("P57"), french="Q142" in byq[q]["countries"] and (ids("P364") or ["Q150"])[0] == "Q150", cast=ids("P161")[:6], franchise=ids("P179", "P8345"))
    # The best known are enough: neither names nor page views are requested for the others
    kept = sorted((w for w in kept if "wiki" in w), key=lambda w: -w["links"])
    top, french = {"film": (3500, 1500), "series": (900, 350)}[kind]
    hand = {norm(l.split("|")[0]) for l in (pathlib.Path(__file__).parent / "lists" / "film_songs.txt").read_text().splitlines() if l.strip() and l[0] != "#"}
    rest = kept[top:]; french = [w for w in rest if w["french"]][:french]
    kept = kept[:top] + french + [w for w in rest if w not in french and hand & {norm(n) for n in (w["fr"], w["en"], *w["alt"]) if n}]  # works whose tune is picked by hand
    return kept

def views(allw):
    """Average daily page views of the French article (last 60 days), in batches of 50"""
    saved = CACHE / "views.json"; out = json.loads(saved.read_text()) if saved.exists() else {}
    titles = sorted({w["wiki"] for w in allw if w.get("wiki")} - set(out))
    for i in range(0, len(titles), 50):
        url, more = "https://fr.wikipedia.org/w/api.php?action=query&format=json&prop=pageviews&pvipdays=60&titles=" + urllib.parse.quote("|".join(titles[i:i + 50])), {}
        while more is not None:
            r = get(url + "".join(f"&{k}={urllib.parse.quote(str(v))}" for k, v in more.items()), 1.2); more = r.get("continue")
            for p in r.get("query", {}).get("pages", {}).values():
                v = sorted(x or 0 for x in p.get("pageviews", {}).values())
                if v: out[p["title"]] = v[len(v) // 2]  # median: a TV rerun does not count
        saved.write_text(json.dumps(out, ensure_ascii=False))
    return out

TOP = {"film": 2400, "series": 700}  # works whose composer names are looked up

if __name__ == "__main__":
    out = []
    for kind in sys.argv[2:] or KINDS:
        allw = works(kind); print(kind, len(allw), flush=True)
        seen = views(allw)
        for w in allw: w["views"] = seen.get(w["wiki"], 0)
        allw.sort(key=fame, reverse=True)
        french = [w for w in allw if kind == "film" and w["french"]][:600]
        names = people(p for w in allw[:TOP[kind]] + french for p in w["composers"])  # directors and actors: film_images.py, only for the films kept
        for w in allw: w["composers"] = [names[p] for p in w["composers"] if names.get(p)]
        out += allw
    out.sort(key=fame, reverse=True)
    (CACHE / "films.json").write_text(json.dumps(out, ensure_ascii=False)); print("done", len(out), flush=True)

"""Films and series, step 6: titles of each work, from Wikidata (CC0) and, for Spain and Brazil, from Wikipedia pages. Writes ../data/titles.json.
usage: python3 film_titles.py <cache_dir>
The game shows the English title, except in the work's original language: "Intouchables" in French, "La casa de papel" in Spanish.
The titles used in other countries go into "also": accepted as answers, never shown."""
import json, pathlib, re, subprocess, urllib.parse
from collect import get
from film_build import year
from film_images import ident
from film_music import ALLW, names
from films import claims, entities
from names import norm

HERE = pathlib.Path(__file__).parent
# Labels tried in order, for each language of the game
LABELS = {"en": ["en", "mul"], "es": ["es"], "de": ["de"], "it": ["it"], "pt-BR": ["pt-br", "pt"], "id": ["id"], "ru": ["ru"], "ar": ["ar"], "hi": ["hi"],
          "zh-Hans": ["zh-cn", "zh-hans", "zh-sg", "zh-my"], "zh-Hant": ["zh-tw", "zh-hant", "zh-hk", "zh-mo"]}
# Other names of the work where the title changes from one country to another: "El padrino", "O Poderoso Chefão". All count as correct answers.
ALSO = {"es": ["es", "es-419", "es-mx"], "pt-BR": ["pt-br", "pt"]}
SCRIPT = {"zh-Hans": "Hant-Hans", "zh-Hant": "Hans-Hant"}  # failing that, the common Chinese title, in the right script

def convert(texts, transform):
    """Script conversion done by the Mac (ICU)"""
    code = f'import Foundation\nwhile let l = readLine() {{ print(l.applyingTransform(StringTransform("{transform}"), reverse: false) ?? l) }}'
    out = subprocess.run(["swift", "-e", code], input="\n".join(texts), capture_output=True, text=True, check=True).stdout.splitlines()
    assert len(out) == len(texts); return out

NOISE = r"film|movie|s[eé]ri|\btv\b|televisi|anime|фильм|сериал|फ़िल्म|फिल्म|टीवी|शो|धारावाहिक|فيلم|فلم|مسلسل|电影|電影|电视|電視|影集|\d{4}"  # "(film de 1998)" (a 1998 film) is not part of the title
def clean(s):
    s = re.sub("[\u200b-\u200f\u202a-\u202e]", "", s).strip()
    s = re.sub(r"^\(([^()]+)\)$", r"\1", s)
    return re.sub(rf"\s*[(（][^()（）]*({NOISE})[^()（）]*[)）]$", "", s, flags=re.I) or s

# Release title in a country, as given by the Wikipedia page: "título-bra = Clube da Luta", "''Expediente X'' ([[España]])"
OUTPUT = {"es": ("es", r"'{2,5}([^'\n]{1,80})'{2,5}\s*(?:<br\s*/?>)?\s*(?:\(|en )\s*(?:\[\[)?España"), "pt-BR": ("pt", r"\|\s*t[ií]tulo[-_ ]?bra?\s*=[ \t]*([^\n]+)")}
def released(lang, ids):
    site, pattern = OUTPUT[lang]; ids = sorted(ids); pages, out = {}, {}
    api = lambda host, **q: get(f"https://{host}/w/api.php?format=json&" + urllib.parse.urlencode(q), 1.2)
    for i in range(0, len(ids), 50):
        for q, e in api("www.wikidata.org", action="wbgetentities", props="sitelinks", sitefilter=site + "wiki", ids="|".join(ids[i:i + 50]))["entities"].items():
            if e.get("sitelinks"): pages[e["sitelinks"][site + "wiki"]["title"]] = q
    names = sorted(pages)
    for i in range(0, len(names), 50):
        found = api(f"{site}.wikipedia.org", action="query", prop="revisions", rvprop="content", rvslots="main", rvsection=0, titles="|".join(names[i:i + 50]))["query"]["pages"].values()
        for page in found:
            text = re.sub(r"<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->", "", page["revisions"][0]["slots"]["main"]["*"] if "revisions" in page else "", flags=re.S)
            text = re.sub(r"\{\{\s*(?:nowrap|ubl|noitalic|nobold)\s*\|\s*([^{}|]*)[^{}]*\}\}", r"\1", text, flags=re.I)
            m = re.search(pattern, text)
            title = re.sub(r"\{\{.*?\}\}|'{2,}|\[\[(?:[^|\]]*\|)?|\]\]", "", m[1]) if m else ""
            title = re.split(r"<br|<small|\||\s/\s|, ou\b|;", title.replace("&nbsp;", " ").strip())[0]  # the first title, if there are several
            title = re.sub(r"(?<=\S)\s+\([^()]*\)$", "", clean(title))
            if title and page["title"] in pages: out[pages[page["title"]]] = title
    return out

# Hand-picked theme tunes (film_songs.txt) missing from the list of works: entry found one by one. "Bouba" and "Mimi Cracra" have no reliable one.
HAND = {"Albator, le corsaire de l'espace": "Q117302589", "Arsène Lupin": "Q2422779", "Barbapapa": "Q2379793", "Bioman": "Q1151438", "Capitaine Flam": "Q9046782", "Cat's Eye": "Q3483722",
        "Châteauvallon": "Q524207", "Cobra": "Q2981166", "Columbo": "Q371207", "Death Note": "Q718624", "Demon Slayer": "Q63350570", "F1, le film": "Q114246242", "Galaxy Express 999": "Q3094550",
        "Goldorak": "Q700424", "Jayce et les Conquérants de la lumière": "Q1684398", "Jeanne et Serge": "Q2624529", "Jujutsu Kaisen": "Q98836216", "Juliette je t'aime": "Q16143145",
        "Ken le Survivant": "Q11362502", "L'Île aux enfants": "Q3205682", "La Fille en rouge": "Q634724", "Le Miracle de l'amour": "Q3224566", "Les Bisounours": "Q13357954",
        "Les Chevaliers du Zodiaque": "Q3790110", "Les Minipouss": "Q17018565", "Les Mystérieuses Cités d'or": "Q1218397", "Les Popples": "Q1987612", "Naruto": "Q25929253",
        "Neuilly sa mère !": "Q3338634", "Nicky Larson": "Q3006142", "Olive et Tom": "Q954612", "Power Rangers": "Q513809", "Princesse Sarah": "Q702071", "Ranma ½": "Q3419007",
        "Rémi sans famille": "Q709818", "Sailor Moon": "Q704353", "San Ku Kaï": "Q2777601", "Tokyo Ghoul": "Q40239998", "Tom Sawyer": "Q698394", "Ulysse 31": "Q1637108", "Validé": "Q88252669"}

# Original language: that of the original title if the work is performed in it, otherwise the most precise one the entry gives
SPOKEN = {"Q1860": "en", "Q150": "fr", "Q1321": "es", "Q188": "de", "Q652": "it", "Q5146": "pt", "Q750553": "pt", "Q9240": "id", "Q7737": "ru", "Q13955": "ar", "Q29919": "ar", "Q1568": "hi",
          "Q7850": "zh", "Q9192": "zh", "Q9186": "zh", "Q727694": "zh"}
SHOWN = {"pt": ["pt-BR"], "zh": ["zh-Hans", "zh-Hant"]}
FRENCH = {"Arthur et les Minimoys", "Clémentine", "L'Amant", "L'Apprenti Père Noël", "La Science des rêves", "La Tortue rouge", "Le Cinquième Élément", "Le Dernier Tango à Paris", "Léon",
          "Les Mystérieuses Cités d'or", "Valérian et la Cité des mille planètes"}  # French films shot in another language, or incomplete entry
FOREIGN = {"La Déchirure", "La Nuit au musée", "Les Chariots de feu", "Les Popples", "Mort sur le Nil", "Rivalité passionnée", HAND["Rémi sans famille"]}  # the entry gives a translation as the original title
ENGLISH = {"9 Mois ferme": "9 Month Stretch", "Bioman": "Bioman", "L'Ennemi public n° 1": "Mesrine: Public Enemy No. 1"}  # the entry's English label is not the release title
def origin(e, title):
    named = {"zh" if c["language"] == "yue" else c["language"].split("-")[0] for c in claims(e, "P1476")}
    spoken = {SPOKEN.get(c["id"], c["id"]) for c in claims(e, "P364")}
    langs = named & spoken or (named if len(named) == 1 else spoken)
    if title in FRENCH: langs = langs | {"fr"}
    if title in FOREIGN or e["id"] in FOREIGN: langs = set()
    return {shown for l in langs for shown in SHOWN.get(l, [l])}

# Common names missing from the entries: short name, English title used in another country
MORE = {"Albator, le corsaire de l'espace": ["Albator"], "Avengers": ["Avengers Assemble"], "Basil, détective privé": ["Basil"], "Bouba, le petit ourson": ["Bouba"], "Denver, le dernier dinosaure": ["Denver"],
        "Die Hard 4 : Retour en enfer": ["Die Hard 4.0"], "E.T., l'extra-terrestre": ["E.T.", "ET"], "Intouchables": ["Untouchable"], "L'Ennemi public n° 1": ["Mesrine"], "Les Chevaliers du Zodiaque": ["Knights of the Zodiac"],
        "Mektoub, My Love: canto uno": ["Mektoub"], "Priscilla, folle du désert": ["Priscilla"], "Seven": ["Se7en"]}

def main():
    files = {n: json.loads((HERE.parent / "data" / n).read_text()) for n in ("films.json", "images.json", "videos.json")}
    by_id = {ident(w)[1:]: w["q"] for w in ALLW}
    by_title = {}
    for w in ALLW: by_title.setdefault((norm(names(w)[0]), w["kind"], year(w)[0]), w["q"])
    wrong = {}
    for line in (HERE / "lists" / "film_wrong.txt").read_text().splitlines():
        if line[0] != "#": title, *bad = line.split(" = "); wrong[title] = set(bad)
    for e in [e for entries in files.values() for e in entries]:
        e["titles"] = [n for n in dict.fromkeys(e["titles"] + MORE.get(e["title"], [])) if n not in wrong.get(e["title"], ())]
    lost = []
    for name, entries in files.items():
        for i, e in enumerate(entries):
            q = by_title.get((norm(e["title"]), e["kind"], e["year"])) if name == "films.json" else by_id.get(e["id"][1:])
            if not q or not q.startswith("Q"): q = HAND.get(e["title"])
            if not q: lost.append((e["title"], e["year"])); continue
            entries[i] = {"id": e["id"], "q": q, **{k: v for k, v in e.items() if k not in ("id", "q")}}
    print("no Wikidata entry:", len(set(lost)), sorted(set(lost)))
    french = {e["q"]: e["title"] for l in files.values() for e in l if "q" in e}; ids = set(french)
    found, common, also, unsure = {}, {}, {}, {lang: set() for lang in ALSO}
    languages = "|".join(sorted({"zh"} | {l for ls in [*LABELS.values(), *ALSO.values()] for l in ls}))
    for q, e in [x for group in (ids - set(HAND.values()), ids & set(HAND.values())) for x in entities(group, "labels|aliases", languages)]:
        label = {l: clean(v["value"]) for l, v in e.get("labels", {}).items()}
        found[q] = {lang: next(label[l] for l in ls if label.get(l)) for lang, ls in LABELS.items() if any(label.get(l) for l in ls)}
        common[q] = label.get("zh")
        for lang, ls in ALSO.items():
            own = [n for l in ls for n in [label.get(l), *(clean(a["value"]) for a in e.get("aliases", {}).get(l, []))] if n]
            also.setdefault(q, []).extend(n for n in own if norm(n) != norm(found[q].get("en", "")))
            if not label.get(ls[0]) or label[ls[0]] == found[q].get("en"): unsure[lang].add(q)
    for lang, ids in unsure.items():
        titles = released(lang, ids); print(lang, len(ids), "titles to look up,", len(titles), "found")
        for q, title in titles.items(): found[q][lang] = title
    for lang, transform in SCRIPT.items():
        todo = [q for q in found if lang not in found[q] and common[q]]
        for q, text in zip(todo, convert([common[q] for q in todo], transform)): found[q][lang] = text
    # Some titles labelled "China" are typed in traditional characters
    simplified = [q for q in found if "zh-Hans" in found[q]]
    for q, text in zip(simplified, convert([found[q]["zh-Hans"] for q in simplified], "Hant-Hans")): found[q]["zh-Hans"] = text.replace("牠", "它")
    for lang in LABELS: print(lang, sum(lang in t for t in found.values()), "of", len(found))
    origins = {q: origin(e, french[q]) for q, e in entities(set(french), "claims")}
    for q, title in french.items():
        if title in ENGLISH: found[q]["en"] = ENGLISH[title]
    shown = {q: {"en": t["en"]} if "en" in t else {} for q, t in found.items()}
    for q, t in shown.items(): t.update({l: n for l, n in ({"fr": french[q]} | found[q]).items() if l in origins[q] and n != t.get("en")})
    # An alternative name that is the title of another work in the game is not a correct answer, except for two works with the same name ("Daredevil")
    owners, seen = {}, {}
    for q, t in found.items():
        for n in t.values(): owners.setdefault(norm(n), set()).add(t.get("en"))
        for n in [french[q], *shown[q].values()]: seen.setdefault(norm(n), set()).add(t.get("en"))
    free = lambda q, n, taken: taken.get(norm(n), set()) <= {found[q].get("en")} and n not in wrong.get(french[q], ()) and n not in shown[q].values()
    others = {q: list(dict.fromkeys([n for n in t.values() if free(q, n, seen)] + [n for n in also.get(q, []) if free(q, n, owners) and free(q, n, seen)])) for q, t in found.items()}
    out = {q: t | ({"also": others[q]} if others[q] else {}) for q, t in sorted(shown.items(), key=lambda x: int(x[0][1:]))}
    (HERE.parent / "data" / "titles.json").write_text("{\n" + ",\n".join(f"{json.dumps(q)}: {json.dumps(t, ensure_ascii=False)}" for q, t in out.items() if t) + "\n}\n")
    for name, entries in files.items(): (HERE.parent / "data" / name).write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in entries) + "\n]\n")

if __name__ == "__main__": main()

"""Name cleaning, shared by the steps that build the catalogue."""
import re, unicodedata

BAD = re.compile(r"\b(live|karaok[eé]|instrumental|tribute|made famous|originally performed|cover|remix(es|ed)?|rmx|rework(ed)?|mashup|acoustic|acoustique|unplugged|"
                 r"sped up|slowed|demo|re-?record(ed|ing)?|medley|megamix|mixed|a cappella|nightcore|commentary|interlude|skit|intro|outro|en concert|"
                 r"lullaby|orchestral|symphonique|session|rehearsal|bootleg|dub|vip|8d|reprise|taylor.s version)\b", re.I)
JUNK = re.compile(r"\b(remaster(ed|is[ée]e?)?|radio|edit|mix|version|mono|stereo|single|original|extended|album|soundtrack|bande originale|b\.?o\.?f?|from|theme|deluxe|bonus|"
                  r"explicit|clean|digital|anniversary|full length|long|short|vocal|club|lp|ep|12\"|7\"|12''|7''|12 inch|7 inch|official|video|(19|20)\d\d)\b", re.I)
FEAT = re.compile(r"[\s(\[]*\b(feat\.|ft\.|(feat|featuring|ft|mit)\s).*$", re.I)

def clean_title(t):
    """Title without edition mentions, or None if it is not the original version."""
    t = t.replace("’", "'").replace("´", "'").strip()
    head, *tail = re.split(r"\s+[-–—]\s+", t)
    for part in tail:
        if BAD.search(part): return None
        if not (JUNK.search(part) or FEAT.search(" " + part)): head += " - " + part
    out = head
    for m in re.finditer(r"\s*[(\[]([^)\]]*)[)\]]", head):
        if m.start() == 0: continue
        if BAD.search(m[1]): return None
        if JUNK.search(m[1]) or FEAT.search(" " + m[1]) or re.match(r"(with|avec)\s", m[1], re.I): out = out.replace(m[0], "")
    out = re.sub(r"\s*[(\[][^)\]]*$", "", FEAT.sub("", out)).strip(" -")  # truncated parenthesis: "(Radio Edit"
    return out or None

def norm(t):
    t = t.lower().replace("$", "s").replace("ø", "o").replace("œ", "oe").replace("æ", "ae").replace("ß", "ss").replace("&", " and ").replace("’", "'")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if not unicodedata.combining(c))
    t = re.sub(r"['`´.]", "", t)
    t = re.sub(r"[^\w]+", " ", t).strip()
    t = re.sub(r"\b(and|et|n)\b", " ", t)
    t = re.sub(r"^(the|les|le|la) (?=\w)", "", t.strip())
    return " ".join(t.split())

def key_title(t):
    t = re.sub(r"\s*[(\[][^)\]]*[)\]]\s*", " ", t) if not re.fullmatch(r"\s*[(\[][^)\]]*[)\]]\s*", t) else t
    return norm(t).replace(" ", "")

SPLIT = re.compile(r"\s+(?:feat\.?|featuring|ft\.?|with|avec|and|et|x|vs\.?|&|/|\+)\s+|\s*[,;]\s+|\s*\((?:feat|featuring|ft)\b", re.I)
def key_artist(a): return norm(SPLIT.split(a)[0]).replace(" ", "")
def key(a, t): return key_artist(a) + "|" + key_title(t)

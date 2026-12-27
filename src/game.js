// Pure game rules: comparing answers and drawing tracks.

export const STYLES = ["pop", "rock", "french", "rap", "soul", "funk", "disco", "electro", "house", "dance", "metal", "blues", "jazz", "reggae", "latino", "folk", "screen"];

// Share of each popularity tier, from 1 (everyone knows it) to 5 (niche). Tiers are the same for all genres: see catalogue/levels.py.
// `rare`: tier of the 10 to 15% of lesser-known tracks slipped into each game. It follows the level: on easy, “lesser-known” is still a real hit.
export const LEVELS = {
  easy: { weights: [100, 0, 0, 0, 0], rare: 2 },
  medium: { weights: [45, 55, 0, 0, 0], rare: 3 },
  intermediate: { weights: [10, 45, 45, 0, 0], rare: 4 },
  expert: { weights: [0, 10, 50, 40, 0], rare: 5 },
  nonstop: { weights: [0, 0, 20, 45, 35], rare: 5 },
};

// ---------- Answers ----------

const SPECIAL = { ø: "o", œ: "oe", æ: "ae", ß: "ss", ł: "l", đ: "d", $: "s" };

export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/(?<=\p{L})!(?=\p{L})/gu, "i") // P!nk
    .replace(/[øœæßłđ$]/g, (c) => SPECIAL[c])
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\b([a-z]) *\. *(?=[a-z]\b)/g, "$1") // R.E.M. -> rem
    .replace(/['’`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/(?<=\S )(and|et|n)(?= \S)/g, "") // only between two words: “E.T.” stays a title
    .replace(/^ *(the|les|le|la|l|a|un|une) +(?=\S)/, "")
    .replace(/\b(?:number|numero)\b/g, "no") // Mambo No. 5
    .replace(/\s+/g, " ")
    .trim();
}

// Edit distance where swapping two neighbouring letters counts as a single mistake.
export function distance(a, b) {
  let before = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    [before, previous] = [previous, row];
  }
  return previous[b.length];
}

const tolerance = (length) => (length <= 3 ? 0 : length <= 6 ? 1 : length <= 11 ? 2 : 3);
const digits = (text) => text.replace(/\D/g, "");
const sorted = (text) => text.split(" ").sort().join("");

function close(given, expected) {
  if (digits(given) !== digits(expected)) return false;
  const a = given.replaceAll(" ", "");
  const b = expected.replaceAll(" ", "");
  if (!a || !b) return false;
  return distance(a, b) <= tolerance(b.length) || sorted(given) === sorted(expected);
}

const FEATURING = /[\s([]+(?:feat|featuring|ft|with|avec)\b\.?.*$/i;

// Common names that no spelling tolerance would catch.
const ALIASES = {
  "supreme ntm": ["NTM"], "notorious big": ["Biggie", "Notorious"], "2pac": ["Tupac"], diddy: ["P. Diddy", "Puff Daddy"], "kanye west": ["Ye"], m: ["Matthieu Chedid"],
  "electric light orchestra": ["ELO"], "orchestral manoeuvres in the dark": ["OMD"], "creedence clearwater revival": ["CCR", "Creedence"], "red hot chili peppers": ["RHCP", "Red Hot"],
  "rage against the machine": ["RATM"], "guns roses": ["GNR"], "earth wind fire": ["EWF"], "elvis presley": ["Elvis"], "johnny hallyday": ["Johnny"], "mc solaar": ["Solaar"],
  "led zeppelin": ["Led Zep"], "terence trent darby": ["Sananda Maitreya"], kofs: ["13 Organisé", "Jul"], "joachim garraud": ["David Guetta"],
  "carole fredericks": ["Jean-Jacques Goldman", "Fredericks Goldman Jones"], "edith piaf": ["Piaf"],
};

const NAMES = /\s+(?:feat\.?|featuring|ft\.?|with|avec|and|et|x|vs\.?|&|\/|\+)\s+|\s*[,;]\s+/i;

function artistForms(artist) {
  const parts = artist.split(NAMES);
  const forms = [artist, artist.replace(FEATURING, ""), ...parts].map(normalize).filter(Boolean);
  return [...forms, ...forms.flatMap((form) => (ALIASES[form] ?? []).map(normalize))];
}

const PART = /[\s,(-]*\b(?:pts?|parts?)\b\.?\s*(?:\d|[ivx]+\b|one|two)(?:\s*(?:&|and|-)\s*(?:\d|[ivx]+\b|two))?\)?\s*$/i;
const NUMBERS = [
  ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  ["zero", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"],
];

// Accepted spellings: with or without parentheses, without “Pt. 1”, “Song two” for “Song 2”, “7 Nation Army” for “Seven…”, “to you” for “2 U”.
function titleForms(title) {
  const forms = titleVariants(title).concat(titleVariants(title.replace(PART, "")));
  const spelled = NUMBERS.flatMap((words) => [
    ...forms.map((form) => form.replace(/\b(?:10|\d)\b/g, (n) => words[n])),
    ...forms.map((form) => form.replace(/\p{L}+/gu, (word) => (words.indexOf(word) > 1 ? words.indexOf(word) : word))),
  ]);
  const texted = forms.map((form) => form.replace(/\b2\b/g, "to").replace(/\b4\b/g, "for"));
  return [...new Set([...forms, ...spelled, ...texted])];
}

function titleVariants(title) {
  const inside = [...title.matchAll(/[([]([^)\]]+)[)\]]/g)].map((m) => m[1]).filter((t) => normalize(t).length > 5);
  const bare = title.replace(/[([][^)\]]*[)\]]/g, " ");
  return [title, bare, ...inside, ...title.split(/\s+\/\s+/)].map(titleKey).filter(Boolean);
}

// Spoken or shortened English: both spellings count (“Me & U”, “I Wanna…”).
const SPOKEN = new Map(Object.entries({
  u: "you", ya: "you", ur: "your", r: "are", luv: "love", nite: "night", tonite: "tonight", thru: "through", cuz: "because", coz: "because", cos: "because", cause: "because",
  wanna: "want to", gonna: "going to", gotta: "got to", im: "i am", youre: "you are", theres: "there is", its: "it is", ive: "i have", ill: "i will", dont: "do not", doesnt: "does not", cant: "can not", wont: "will not", til: "till", until: "till",
}));
const titleKey = (text) => normalize(text).replace(/\S+/g, (word) => SPOKEN.get(word) ?? word);

// Words whose omission does not change the title.
const SMALL = new Set(("the a an of to in on at for with from by is are am be it i me my you your we us he she his her this that so oh " +
  "will can do not have has was " +
  "de du des d l le la les un une au aux en dans sur pour par avec je j tu il elle on nous vous mon ma mes ton ta tes son sa ses te se s ce c cette qui que qu est es suis y").split(" "));

// Spelling “by ear”: “Nokin on even dor” for “Knockin' on Heaven's Door”.
const heard = (word) => word
  .replace(/^kn/, "n").replace(/ph/g, "f").replace(/qu|ck|c(?![eiyh])/g, "k").replace(/c(?=[eiy])/g, "s").replace(/eaux?|aux?/g, "o").replace(/ee/g, "i").replace(/ea|ai|ei|ay|ey/g, "e")
  .replace(/oo|ou/g, "u").replace(/y/g, "i").replace(/z/g, "s").replace(/h/g, "").replace(/(.)\1+/g, "$1").replace(/(?<=..)(?:es|s|e|t|x)$/, "");
const sameWord = (a, b) => a === b || (a.length > 2 && b.length > 3 && (distance(a, b) <= (b.length < 6 ? 1 : b.length < 9 ? 2 : 3) || heard(a) === heard(b)));

// Title respected but incomplete: all the words given are in the title, in order, and the essential part is there.
function mostly(given, expected) {
  const words = expected.split(" ");
  const weight = (word) => word.length * (SMALL.has(word) ? 0.5 : 1);
  const found = [];
  let from = 0;
  for (const word of given.split(" ")) {
    const at = words.findIndex((other, i) => i >= from && sameWord(word, other));
    if (at >= 0) found.push(words[at]), (from = at + 1);
    else if (!SMALL.has(word)) return false; // a word foreign to the title: it is another one
  }
  const sum = (list) => list.reduce((total, word) => total + weight(word), 0);
  const strong = (list) => list.filter((word) => !SMALL.has(word));
  const main = strong(words);
  const enough = main.length > 1 ? strong(found).length > 1 : strong(found).some((word) => word.length > 5);
  return enough && sum(found) >= 0.6 * sum(words);
}

const sameTitle = (given, expected) => close(given, expected) || (digits(given) === digits(expected) && mostly(given, expected));

// Catalogue artists and titles. Typing exactly another known artist or title is not a typo.
export const vocabulary = (tracks) => ({
  artists: new Set(tracks.flatMap((t) => [t.artist, ...(t.by ?? [])]).map(normalize)),
  titles: new Set(tracks.flatMap((t) => titleVariants(t.title))),
});

// For films, the surname is enough: “Spielberg”, “De Niro”.
const surnames = (name) => [name.replace(/^\S+\s+/, ""), name.split(/\s+/).at(-1)].filter((form) => form.length > 2);

// For a film or series, `title` is the work; `titles` and `by` list the other right answers (original title, performer…).
export function judge(track, answer, known = vocabulary([])) {
  const title = titleKey(answer.title ?? "");
  const names = [track.artist, ...(track.by ?? [])];
  const artists = [...names, ...(track.kind ? names.flatMap(surnames) : [])].flatMap(artistForms);
  const isArtist = (text) => {
    const artist = normalize(text);
    return artists.includes(artist) || (!known.artists.has(artist) && artists.some((form) => close(artist, form)));
  };
  const titles = [track.title, ...(track.titles ?? [])].flatMap(titleForms);
  return {
    // “David Guetta ft Zara Larson”: every name given must be right.
    artist: isArtist(answer.artist ?? "") || (answer.artist ?? "").split(NAMES).every(isArtist),
    title: titles.includes(title) || (!known.titles.has(title) && titles.some((form) => sameTitle(title, form))),
    year: String(answer.year ?? "").trim() === String(track.year),
  };
}

// Artist and title each typed in the other's box: put them back if that scores more.
export function correct(track, answer, known) {
  const marks = judge(track, answer, known);
  const answerSwapped = { ...answer, artist: answer.title, title: answer.artist };
  const swapped = judge(track, answerSwapped, known);
  return swapped.artist + swapped.title > marks.artist + marks.title ? { answer: answerSwapped, marks: swapped } : { answer, marks };
}

// ---------- Draw ----------

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function weighted(entries) {
  let roll = Math.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  return (entries.find(([, weight]) => (roll -= weight) < 0) ?? entries.at(-1))[0];
}

// What must not come back within a game: the artist, or the saga for a film (otherwise only one John Williams per evening).
export const mainArtist = (track) => track.saga ?? artistForms(track.artist).at(2) ?? normalize(track.artist);

// Music, image or video: only films and series have several kinds of rounds.
export const medium = (track) => (track.video ? "video" : track.image ? "image" : "music");

// One track for a genre and a tier: first the decade (square root, so that rich years do not crush
// the others), then the track. If the slot is empty, widen to the neighbouring tier, then accept an artist again.
// `played`: tracks from past games, oldest to newest. When a tier is used up, replay the oldest rather than change difficulty.
export function drawTrack(tracks, { style, tier, sort, used, played = new Set(), artists, lastDecade }) {
  const own = tracks.filter((x) => x.style === style && !used.has(x.id));
  const same = own.filter((x) => medium(x) === sort);
  tracks = same.length ? same : own;
  const tiers = [1, 2, 3, 4, 5].sort((a, b) => Math.abs(a - tier) - Math.abs(b - tier) || a - b); // at equal distance, the better known
  for (const freshArtist of [true, false]) {
    for (const t of tiers) {
      let pool = tracks.filter((x) => x.tier === t && (!freshArtist || !artists.has(mainArtist(x))));
      if (!pool.length) continue;
      const rested = pool.filter((x) => !played.has(x.id));
      if (rested.length) pool = rested;
      else {
        const order = [...played];
        pool = pool.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).slice(0, Math.ceil(pool.length / 2));
      }
      const decades = Object.entries(Object.groupBy(pool, (x) => Math.floor(x.year / 10)));
      return pick(weighted(decades.map(([d, list]) => [list, Math.sqrt(list.length) * (Number(d) === lastDecade ? 0.3 : 1)])));
    }
  }
}

// 10 to 15% of lesser-known tracks, spread over the whole game. Genres alternate, more or less often depending on what they offer
// at the chosen level: on easy, blues has only a few tracks everyone knows, so it comes up less often than pop.
export function drawSession(tracks, { styles, count, level, played }) {
  const { weights, rare } = LEVELS[level];
  const used = new Set();
  const artists = new Set();
  const few = Math.round(count * (0.1 + Math.random() * 0.05));
  const rareSlots = new Set(Array.from({ length: few }, (_, i) => Math.floor(((i + Math.random()) * count) / few)));
  const stock = (style, tier) => tracks.reduce((n, t) => n + (t.style === style && t.tier === tier), 0);
  const share = Object.fromEntries(styles.map((s) => [s, Math.sqrt(1 + weights.reduce((sum, w, t) => sum + w * stock(s, t + 1), 0) / 100)]));
  const passed = Object.fromEntries(styles.map((s) => [s, Math.random()]));

  const session = [];
  const left = [...styles]; // a genre that runs out (short period) leaves its place to the others
  const sorts = shuffle([...new Set(tracks.filter((t) => t.style === "screen").map(medium))]); // films and series: one music, one image, one video, one music…
  let turn = 0;
  for (let i = 0; i < count; i++) {
    const tier = rareSlots.has(i) ? rare : weighted(weights.map((w, t) => [t + 1, w]));
    const lastDecade = session.length ? Math.floor(session.at(-1).year / 10) : undefined;
    let track;
    while (left.length && !track) {
      const style = left.reduce((a, b) => (passed[b] / share[b] < passed[a] / share[a] ? b : a));
      track = drawTrack(tracks, { style, tier, sort: style === "screen" ? sorts[turn++ % sorts.length] : "music", used, played, artists, lastDecade });
      if (track) passed[style] += 0.6 + Math.random() * 0.8;
      else left.splice(left.indexOf(style), 1);
    }
    if (!track) break;
    used.add(track.id);
    artists.add(mainArtist(track));
    session.push(track);
  }
  return session;
}

// ---------- Multiple choice ----------

// What changes with the level: `gap`, the years between the options; `near`, how much the decoys resemble the right title.
const TRAPS = {
  easy: { near: 0, gap: 8 },
  medium: { near: 1, gap: 5 },
  intermediate: { near: 2, gap: 3 },
  expert: { near: 3, gap: 2 },
  nonstop: { near: 4, gap: 1 },
};
const REACH = [0, 60, 12, 6, 3]; // years allowed between the track and its decoys, by `near`

// Name offered: for an image or video, the lead actor at the first two levels, the director after that.
const credit = (track, near) => (near < 2 && medium(track) !== "music" && track.by[0]) || track.artist;

// The lower the score, the better the decoy. On easy, it must sound clearly different; after that, it gets closer: genre, language, era.
function mismatch(track, other, near, [first, last]) {
  const years = Math.abs(track.year - other.year) + (other.year < first || other.year > last ? 12 : 0); // outside the period played, it would rule itself out
  const unknown = 2 * Math.max(0, other.tier - Math.max(2, track.tier)); // an unknown name gets spotted: it is no trap
  if (!near) return unknown + (track.style === other.style && !track.kind ? 3 : 0) + (years < 12 ? 2 : 0) + (other.year < first || other.year > last ? 4 : 0);
  return unknown + (track.style !== other.style ? 9 : 0) + (near > 1 && Boolean(track.fr) !== Boolean(other.fr) ? 6 : 0) + Math.max(0, years - REACH[near]) / 2
    + (near > 2 && track.genres && !track.genres.some((g) => other.genres?.includes(g)) ? 3 : 0);
}

// The four years stay within the period played: a year outside it would rule itself out. Period under four years: spill over on both sides.
function yearChoices(year, gap, [first, last]) {
  if (last - first < 3) [first, last] = [first - 3, Math.min(last + 3, new Date().getFullYear())];
  gap = Math.max(1, Math.min(gap, Math.floor((last - first) / 3)));
  const place = Math.floor(Math.random() * 4); // rank of the right year among the four: not always in the middle
  const after = Math.min(3 - place, Math.ceil((last - year) / gap));
  const jitter = () => Math.round((Math.random() - 0.5) * (gap - 1));
  const years = new Set([year]);
  for (let i = 1; i <= after; i++) years.add(Math.min(last, year + i * gap + jitter()));
  for (let i = 1; years.size < 4 && i < 4; i++) years.add(Math.max(first, year - i * gap + jitter()));
  for (let d = 1; years.size < 4; d++) for (const y of [year + d, year - d]) if (years.size < 4 && y >= first && y <= last) years.add(y); // at the edge of the period, or the same one twice
  return [...years].sort((a, b) => a - b).map(String);
}

// Four options per answer. Artists and titles come from the same four tracks: matching them up teaches nothing. At the last two levels,
// two artists each have two titles in the list: knowing the discography is no longer enough.
export function choices(track, tracks, level, period) {
  const { near, gap } = TRAPS[level];
  const seen = (t) => medium(t) !== "music"; // image or video: the same answers
  const kin = tracks.filter((t) => t.kind === track.kind && seen(t) === seen(track) && t.id !== track.id);
  const ranked = kin.map((t) => [mismatch(track, t, near, period) + Math.random() * 2, t]).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
  const four = [track];
  // A decoy must never be another right answer: same work, featured artist, original title, saga…
  const offer = (t) => ({ artist: credit(t, near), title: t.title });
  const clear = (a, b) => mainArtist(a) !== mainArtist(b) && [judge(a, offer(b)), judge(b, offer(a))].every((m) => !m.artist && !m.title);
  for (const t of ranked) if (four.length < 4 && four.every((o) => clear(o, t))) four.push(t);
  const titles = four.map((t) => t.title);
  if (near > 2 && !track.kind) {
    const twin = (of) => shuffle(kin.filter((t) => t.artist === of.artist && t.id !== of.id)).find((t) => four.every((o) => !judge(o, { title: t.title }).title && !judge(t, { title: o.title }).title))?.title;
    const [own, other] = [twin(track), four.slice(1).findIndex(twin) + 1];
    const pairs = own && other ? [track.title, own, four[other].title, twin(four[other])] : [];
    if (new Set(pairs.map(normalize)).size === 4) titles.splice(0, 4, ...pairs);
  }
  return { artist: shuffle(four.map((t) => credit(t, near))), title: shuffle(titles), year: yearChoices(track.year, gap, period) };
}

// A ticked box is right or wrong: no tolerance. The other options have been checked: only one is right.
export const judgeChoice = (track, answer) => ({ artist: [credit(track, 0), track.artist].includes(answer.artist), title: answer.title === track.title, year: answer.year === String(track.year) });

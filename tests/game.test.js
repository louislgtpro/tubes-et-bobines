import { expect, setDefaultTimeout, test } from "bun:test";
import { choices, correct, drawSession, judge, judgeChoice, LEVELS, mainArtist, medium, STYLES, vocabulary } from "../src/game.js";
import { lanAddress } from "../src/network.js";
import { evenVolume, fadeOut } from "../public/common.js";
import { qrMatrix } from "../public/qr.js";

const ROOT = new URL("../", import.meta.url); // the game folder

setDefaultTimeout(60_000); // thousands of draws: a slow machine goes over the usual 5 seconds

const ok = (track, answer, known) => {
  const { artist, title } = judge({ artist: "", title: "", year: 1980, ...track }, answer, known);
  return "artist" in answer ? artist : title;
};

const load = (name) => Bun.file(new URL(name, ROOT)).json();

test("artists: case, accents, articles and small typos accepted", () => {
  for (const [truth, given] of [
    ["Beyoncé", "beyonce"], ["The Beatles", "beatles"], ["The Beatles", "Les Beatels"], ["P!nk", "pink"], ["Ke$ha", "kesha"],
    ["AC/DC", "acdc"], ["R.E.M.", "rem"], ["Guns N' Roses", "guns and roses"], ["Simon & Garfunkel", "simon et garfunkel"],
    ["Queen & David Bowie", "David Bowie"], ["Queen & David Bowie", "queen"], ["JAY-Z feat. Alicia Keys", "jay z"],
    ["Michael Jackson", "Jackson Michael"], ["Michael Jackson", "mickael jackson"], ["Depeche Mode", "dépêche mode"], ["U2", "u2"],
    ["Téléphone", "telefone"], ["Suprême NTM", "ntm"], ["OutKast feat. 2Pac", "tupac"], ["Orchestral Manoeuvres in the Dark", "OMD"], ["Guns N' Roses", "gnr"], ["Jean-Jacques Goldman", "jean jacques goldmann"],
  ]) expect([truth, given, ok({ artist: truth }, { artist: given })]).toEqual([truth, given, true]);
});

test("artists: wrong answers rejected", () => {
  const known = vocabulary(["Sade", "Slade", "Blur", "Blue"].map((artist) => ({ artist, title: "" })));
  for (const [truth, given] of [
    ["U2", "UB40"], ["U2", "U"], ["Abba", ""], ["ABBA", "Aha"], ["Prince", "Queen"], ["Sade", "Slade"], ["Blur", "Blue"], ["Maroon 5", "Maroon"],
    ["The Beatles", "the"], ["Michael Jackson", "Janet Jackson"], ["M", "N"],
  ]) expect([truth, given, ok({ artist: truth }, { artist: given }, known)]).toEqual([truth, given, false]);
});

test("titles: brackets optional, numbers exact", () => {
  for (const [truth, given, expected] of [
    ["(I Can't Get No) Satisfaction", "satisfaction", true], ["(I Can't Get No) Satisfaction", "i cant get no satisfaction", true],
    ["Sweet Dreams (Are Made of This)", "sweet dreams", true], ["Smells Like Teen Spirit", "smell like teen spirit", true],
    ["Étienne", "etienne", true], ["Le Freak", "freak", true], ["99 Luftballons", "98 luftballons", false], ["1999", "1998", false],
    ["Help!", "Hello", false], ["One", "Two", false], ["Hello", "", false], ["L'Aventurier", "l aventurier", true],
    ["The Look Of Love, Pt.1", "the look of love", true], ["Papa's Got A Brand New Bag (Pt. 1)", "papas got a brand new bag", true],
    ["Song 2", "song two", true], ["Song 2", "song three", false], ["Mambo No. 5 (A Little Bit of...)", "mambo number five", true],
    ["Mambo No. 5 (A Little Bit of...)", "mambo number 5", true],
  ]) expect([truth, given, ok({ title: truth }, { title: given })]).toEqual([truth, given, expected]);
});

test("titles: missing words, spelling by ear and text speak accepted, other titles rejected", () => {
  const known = vocabulary(["I Want You", "Wake Me Up", "Angie", "Angel", "Love Me Harder"].map((title) => ({ artist: "", title })));
  for (const [truth, given, expected] of [
    ["Me & U", "Me and you", true], ["This One's for You", "This one for you", true], ["Nothing Compares 2 U", "nothing compares to you", true], ["Seven Nation Army", "7 nation army", true],
    ["I Wanna Dance with Somebody (Who Loves Me)", "i want to dance with somebody", true], ["Bohemian Rhapsody", "boemian rapsodie", true], ["Knockin' on Heaven's Door", "nokin on even dor", true],
    ["Être une femme", "etre une fame", true], ["Je l'aime à mourir", "je laime a mourir", true], ["Il jouait du piano debout", "piano debout", false], ["Il jouait du piano debout", "il jouait piano debout", true],
    ["Wake Me Up Before You Go-Go", "wake me up before you go", true], ["Wake Me Up Before You Go-Go", "wake me up", false], ["I Want You Back", "I want you", false], ["Can't Take My Eyes Off You", "take my eyes off you", true],
    ["In the Air Tonight", "air tonight", true], ["Les Lacs du Connemara", "le lac du connemara", true], ["Les Lacs du Connemara", "connemara", false], ["Billie Jean", "billie", false], ["Angie", "Angel", false],
    ["I Want to Hold Your Hand", "i want to kiss your hand", false], ["Love Me Tender", "Love me harder", false], ["Hello", "you", false], ["I Will Survive", "survive", true], ["Me & U", "you", false], ["Le Freak", "the", false],
  ]) expect([truth, given, ok({ title: truth }, { title: given }, known)]).toEqual([truth, given, expected]);
});

test("artist and title swapped: put back in place, not scored twice", () => {
  const guetta = { artist: "David Guetta feat. Zara Larsson", title: "This One's for You", year: 2016 };
  expect(correct(guetta, { artist: "This one for you", title: "David Guetta ft Zara Larson", year: "2016" })).toEqual({ answer: { artist: "David Guetta ft Zara Larson", title: "This one for you", year: "2016" }, marks: { artist: true, title: true, year: true } });
  expect(correct({ artist: "Cassie", title: "Me & U", year: 2006 }, { artist: "Me and you", title: "Cassie" }).marks).toEqual({ artist: true, title: true, year: false });
  expect(correct(guetta, { title: "david guetta" }).marks).toEqual({ artist: true, title: false, year: false });
  expect(correct({ artist: "Black Sabbath", title: "Black Sabbath", year: 1970 }, { artist: "black sabbath" }).marks).toEqual({ artist: true, title: false, year: false });
  expect(judge(guetta, { artist: "david guetta, abba, queen" }).artist).toBe(false);
  expect(judge(guetta, {})).toEqual({ artist: false, title: false, year: false });
});

test("films: French or original title, composer or performer", () => {
  const film = { artist: "John Williams", by: ["London Symphony Orchestra"], title: "Les Dents de la mer", titles: ["Jaws"], year: 1975, kind: "film", saga: "jaws" };
  for (const [answer, expected] of [
    [{ title: "dents de la mer", artist: "jhon williams", year: "1975" }, { artist: true, title: true, year: true }],
    [{ title: "Jaws", artist: "london symphony orchestra", year: "1976" }, { artist: true, title: true, year: false }],
    [{ title: "Piranhas", artist: "Hans Zimmer" }, { artist: false, title: false, year: false }],
  ]) expect(judge(film, answer)).toEqual(expected);
  expect(mainArtist(film)).toBe("jaws");
  const still = { ...film, artist: "Steven Spielberg", by: ["Roy Scheider", "Robert De Niro"], image: true };
  for (const [given, expected] of [["Spielberg", true], ["roy sheider", true], ["de niro", true], ["Niro", true], ["Steven", false], ["Roy", false], ["Kubrick", false]])
    expect([given, judge(still, { artist: given }).artist]).toEqual([given, expected]);
});

test("year: exact only", () => {
  const track = { artist: "a", title: "b", year: 1984 };
  expect(judge(track, { year: " 1984 " }).year).toBe(true);
  expect(judge(track, { year: "1985" }).year).toBe(false);
  expect(judge(track, {}).year).toBe(false);
});

const KEYS = STYLES.length;
const catalogue = Array.from({ length: 6000 }, (_, i) => ({
  id: i, artist: `Artist ${i % 2500}`, title: `T${i}`, year: 1960 + (i % 67), style: STYLES[i % KEYS], tier: 1 + (Math.floor(i / KEYS) % 5),
}));

test("draw: 10 to 15% lesser-known titles, no duplicates, spread over the game", () => {
  for (const [level, { rare, weights }] of Object.entries(LEVELS))
    for (const [count, low, high] of [[10, 1, 2], [50, 5, 8], [100, 10, 15]])
      for (let run = 0; run < 10; run++) {
        const s = drawSession(catalogue, { styles: STYLES, count, level });
        expect(s.length).toBe(count);
        expect(new Set(s.map((t) => t.id)).size).toBe(count);
        expect(new Set(s.map(mainArtist)).size).toBe(count);
        expect(s.every((t) => t.tier === rare || weights[t.tier - 1] > 0)).toBe(true); // never a title from another level
        if (weights[rare - 1]) continue;
        const places = s.flatMap((t, i) => (t.tier === rare ? [i] : []));
        expect(places.length >= low && places.length <= high).toBe(true);
        if (count === 100) expect(places.some((i) => i < 50) && places.some((i) => i >= 50)).toBe(true);
      }
});

test("draw: on easy, a genre with few hits comes up less often", () => {
  const list = catalogue.filter((t) => ["pop", "blues"].includes(t.style) && !(t.style === "blues" && t.tier === 1 && t.id % 5));
  const s = drawSession(list, { styles: ["pop", "blues"], count: 40, level: "easy" });
  const blues = s.filter((t) => t.style === "blues").length;
  expect(blues > 2 && blues < 18).toBe(true);
});

test("draw: films and series, music, image and video in turn, never the same work twice", () => {
  const films = Array.from({ length: 1800 }, (_, i) => ({ id: `f${i}`, image: i % 3 === 1, video: i % 3 === 2, artist: "x", title: `F${i}`, saga: `s${i % 600}`, year: 1970 + (i % 57), style: "screen", tier: 1 + (Math.floor(i / 3) % 5) }));
  for (const styles of [["screen"], ["pop", "screen", "rap"]]) {
    const s = drawSession([...catalogue.filter((t) => t.style !== "screen"), ...films], { styles, count: 60, level: "medium" }).filter((t) => t.style === "screen");
    expect(s.length).toBeGreaterThanOrEqual(15);
    expect(s.every((t, i) => i < 3 || medium(t) === medium(s[i - 3]))).toBe(true);
    expect(new Set(s.slice(0, 3).map(medium)).size).toBe(3);
    expect(new Set(s.map((t) => t.saga)).size).toBe(s.length);
  }
});

test("draw: chosen genres only; played titles come back only once the tier is used up, oldest first", () => {
  const played = new Set(catalogue.filter((t) => t.id % 2).map((t) => t.id));
  const s = drawSession(catalogue, { styles: ["funk", "soul"], count: 40, level: "easy", played });
  expect(s.every((t) => ["funk", "soul"].includes(t.style) && !played.has(t.id))).toBe(true);
  const hits = catalogue.filter((t) => t.style === "funk" && t.tier === 1);
  const old = new Set(hits.slice(0, Math.ceil(hits.length / 2)).map((t) => t.id));
  const again = drawSession(catalogue, { styles: ["funk"], count: 10, level: "easy", played: new Set(hits.map((t) => t.id)) }).filter((t) => t.tier === 1);
  expect(again.length).toBeGreaterThanOrEqual(8); // the level does not drift
  expect(old.has(again[0].id)).toBe(true);
});

test("draw: a genre that runs out leaves its place to the others", () => {
  const few = [...catalogue.filter((t) => t.style === "funk").slice(0, 3), ...catalogue.filter((t) => t.style === "soul")];
  const s = drawSession(few, { styles: ["funk", "soul"], count: 40, level: "medium" });
  expect([s.length, new Set(s.map((t) => t.id)).size]).toEqual([40, 40]);
  expect(drawSession(few.slice(0, 3), { styles: ["funk", "soul"], count: 10, level: "medium" }).length).toBe(3);
});

// The levels of the real catalogue (catalogue/levels.py): what everyone knows is indeed easy, what has just come out never is.
test("levels: the big hits are easy, new releases and rarities are not", async () => {
  const songs = await Bun.file(new URL("data/tracks.json", ROOT)).json();
  const tier = (artist, title) => songs.find((t) => judge(t, { artist, title }).title && judge(t, { artist }).artist)?.tier;
  const evergreens = `Queen|Bohemian Rhapsody / Michael Jackson|Billie Jean / ABBA|Dancing Queen / Bee Gees|Stayin' Alive / Gloria Gaynor|I Will Survive / Survivor|Eye of the Tiger / Europe|The Final Countdown
    / Nirvana|Smells Like Teen Spirit / Oasis|Wonderwall / The Cranberries|Zombie / Toto|Africa / Eagles|Hotel California / The Beatles|Let It Be / The Beatles|Hey Jude / Ben E. King|Stand By Me / Aretha Franklin|Respect
    / Britney Spears|...Baby One More Time / Spice Girls|Wannabe / Luis Fonsi|Despacito / Lou Bega|Mambo No. 5 / Los Del Río|Macarena / Ed Sheeran|Shape of You / The Weeknd|Blinding Lights / Daft Punk|One More Time
    / Eminem|Lose Yourself / Black Eyed Peas|I Gotta Feeling / Pharrell Williams|Happy / Joe Dassin|Les Champs-Élysées / Claude François|Alexandrie Alexandra / Michel Sardou|Les lacs du Connemara
    / Jean-Jacques Goldman|Quand la musique est bonne / France Gall|Ella, elle l'a / Indochine|L'aventurier / Desireless|Voyage voyage / Louise Attaque|J't'emmène au vent / Stromae|Alors on danse / IAM|Je danse le mia
    / Céline Dion|Pour que tu m'aimes encore / Johnny Hallyday|Allumer le feu / Charles Aznavour|La bohème / Renaud|Mistral gagnant`;
  for (const line of evergreens.split("/ ")) expect([line.trim(), tier(...line.trim().split("|"))]).toEqual([line.trim(), 1]);
  expect(songs.filter((t) => t.tier === 1 && t.year >= 2024).map((t) => t.title)).toEqual([]);
  const count = (n) => songs.filter((t) => t.tier === n).length;
  expect(count(1) > 300 && count(1) < 600 && count(5) > 1000).toBe(true);
});

test("real catalogue: 100 titles for each single genre and each level", async () => {
  const songs = await load("data/tracks.json"), films = await load("data/films.json"), images = await load("data/images.json"), videos = await load("data/videos.json");
  for (const list of [songs, films, images, videos]) expect(new Set(list.map((t) => t.id)).size).toBe(list.length);
  const tracks = [...songs, ...films, ...images, ...videos];
  for (const t of tracks) {
    expect(t.artist && t.title && STYLES.includes(t.style) && t.year >= 1960 && t.year <= 2026 && t.tier >= 1 && t.tier <= 5).toBeTruthy();
    expect([t.title, judge(t, t)]).toEqual([t.title, { artist: true, title: true, year: true }]);
  }
  for (const i of images) expect(i.image).toMatch(/^\/\w+\.jpg$/); // path on TMDB
  for (const f of [...films, ...images, ...videos]) {
    expect(f.year >= 1970 && f.saga && (f.song || f.image || (f.video && f.apple && f.start >= 0)) && ["film", "series"].includes(f.kind)).toBe(true);
    for (const title of f.titles) expect([title, judge(f, { title }).title]).toEqual([title, true]);
    for (const artist of f.by) expect([artist, judge(f, { artist }).artist]).toEqual([artist, true]);
  }
  for (const style of STYLES)
    for (const level of Object.keys(LEVELS)) {
      const s = drawSession(tracks, { styles: [style], count: 100, level });
      expect([style, level, s.length]).toEqual([style, level, 100]);
      if (style === "screen") expect(new Set(s.map((t) => t.saga)).size).toBe(100);
    }
});

// Fingerprint of a code checked with a real QR code reader.
test("QR code: drawing unchanged, address too long rejected", () => {
  const drawing = qrMatrix("http://192.168.1.23/?code=ABCD").map((row) => row.map(Number).join("")).join("");
  expect(Bun.hash(drawing).toString(16)).toBe("f71066d14ed259c4");
  expect(qrMatrix("x".repeat(107))).toBeNull();
});

test("volume: a quiet clip is raised, a loud one lowered, without clipping", () => {
  const loudness = (level) => {
    const wave = Float32Array.from({ length: 4410 }, (_, i) => level * Math.sin(i / 7));
    const pcm = new Int16Array(evenVolume([wave, wave], 44100), 44);
    expect(pcm.length).toBe(8820);
    return Math.sqrt(pcm.reduce((sum, v) => sum + (v / 32767) ** 2, 0) / pcm.length);
  };
  for (const level of [0.05, 0.3, 1]) expect(loudness(level)).toBeGreaterThan(0.13);
  expect(loudness(0)).toBe(0);
  const spike = Float32Array.from({ length: 4410 }, (_, i) => (i === 9 ? 0.9 : 0.001));
  expect(Math.max(...new Int16Array(evenVolume([spike], 44100), 44))).toBeLessThan(32767);
});

test("fade out: the clip stops at the chosen length, fading smoothly", () => {
  const flat = new Float32Array(30 * 1000).fill(0.2);
  const pcm = new Int16Array(evenVolume([flat], 1000, 20), 44);
  expect(pcm.length).toBe(20_000);
  expect(pcm[14_900]).toBe(pcm[0]); // untouched until the last 5 seconds
  expect(pcm.at(-1)).toBe(0);
  for (let i = 15_000; i < 20_000; i++) expect(pcm[i] <= pcm[i - 1] && pcm[i - 1] - pcm[i] < 5).toBe(true);
  expect(fadeOut(5, 10)).toBeCloseTo(0.5);
  expect(new Int16Array(evenVolume([flat.subarray(0, 8000)], 1000, 20), 44).length).toBe(8000); // clip shorter than expected
});

test("multiple choice: four distinct options, only one right, closer and closer", async () => {
  const tracks = [...(await load("data/tracks.json")), ...(await load("data/films.json")), ...(await load("data/images.json")), ...(await load("data/videos.json"))];
  const spread = {};
  for (const level of Object.keys(LEVELS)) {
    const gaps = [];
    for (let n = 0; n < 60; n++) {
      const track = tracks[Math.floor(Math.random() * tracks.length)];
      const four = choices(track, tracks, level, [1960, 2026]);
      for (const field of ["artist", "title", "year"]) {
        expect([track.title, field, new Set(four[field]).size, four[field].length]).toEqual([track.title, field, 4, 4]);
        const right = four[field].filter((value) => judge(track, { [field]: value })[field]);
        expect([track.artist, track.title, field, right.length]).toEqual([track.artist, track.title, field, 1]);
        expect(judgeChoice(track, { [field]: right[0] })[field]).toBe(true);
      }
      const years = four.year.map(Number);
      expect(years[0] >= 1960 && years[3] <= 2026).toBe(true);
      gaps.push(years[3] - years[0]);
    }
    spread[level] = gaps.reduce((a, b) => a + b) / gaps.length;
  }
  const order = Object.values(spread);
  expect(order).toEqual([...order].sort((a, b) => b - a)); // the years get closer together as the level rises
  const places = Array.from({ length: 200 }, () => choices({ ...tracks[0], year: 1990 }, tracks, "medium", [1960, 2026]).year.indexOf("1990"));
  expect(new Set(places).size).toBe(4); // the right year is not always in the middle
  for (const year of [1960, 2011, 2026]) for (const level of Object.keys(LEVELS)) expect(new Set(choices({ ...tracks[0], year }, tracks, level, [year, year]).year).size).toBe(4); // a single year in play
  for (let n = 0; n < 50; n++) expect(choices({ ...tracks[0], year: 2003 }, tracks, "easy", [2000, 2005]).year.every((y) => y >= 2000 && y <= 2005)).toBe(true);
});

test("films and series: the lead actor is always accepted, and offered first at the easier levels", async () => {
  const all = [...(await load("data/images.json")), ...(await load("data/videos.json"))];
  for (const [title, star] of [["Hunger Games", "Jennifer Lawrence"], ["Breaking Bad", "Bryan Cranston"], ["Titanic", "Leonardo DiCaprio"]]) {
    const found = all.filter((t) => t.title === title);
    expect([title, found.length > 0]).toEqual([title, true]);
    for (const t of found) expect([t.by[0], judge(t, { artist: star }).artist]).toEqual([star, true]);
  }
  expect(all.filter((t) => t.artist.split(" & ").some((n) => t.by.includes(n)))).toEqual([]);
  expect(all.filter((t) => !(t.tier >= 1 && t.tier <= 5))).toEqual([]);
});

test("Wi-Fi address: never that of a virtual machine, Docker or a VPN", () => {
  const card = (address, internal = false) => [{ family: "IPv6", address: "fe80::1", internal }, { family: "IPv4", address, internal }];
  expect(lanAddress({ lo0: card("127.0.0.1", true), utun3: card("10.8.0.2"), en0: card("192.168.1.20") })).toBe("192.168.1.20");
  expect(lanAddress({ "vEthernet (WSL)": card("172.20.0.1"), "VirtualBox Host-Only Network": card("192.168.56.1"), "Ethernet 2": card("169.254.3.4"), "Wi-Fi": card("192.168.1.30") })).toBe("192.168.1.30");
  expect(lanAddress({ docker0: card("172.17.0.1"), "br-12ab": card("172.18.0.1"), wlp2s0: card("192.168.0.9") })).toBe("192.168.0.9");
  expect(lanAddress({ bridge100: card("192.168.2.1") })).toBe("192.168.2.1"); // Mac internet sharing: for lack of anything better
  expect(lanAddress({ lo: card("127.0.0.1", true) })).toBeUndefined();
});

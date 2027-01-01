// Tubes & Bobines local server. Start: bun tubes.js, or bun src/server.js without opening the main screen  (PORT, HOST and HISTORY optional)
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { hostname, networkInterfaces, tmpdir } from "node:os";
import { delimiter } from "node:path";
import { fileURLToPath } from "node:url";
import { choices, correct, drawSession, drawTrack, judge, judgeChoice, LEVELS, mainArtist, medium, STYLES, vocabulary } from "./game.js";
import { CONTACT, lanAddress, localUrl, PORTS, REPOSITORY } from "./network.js";
import { esc, ranking } from "../public/common.js";
import { chooseLanguage, digitsOnly, LANGUAGES, systemLanguage, translator } from "../public/i18n.js";

const FIRST_YEAR = 1960;
const LAST_YEAR = new Date().getFullYear();
const MAX_PLAYERS = 12;
const GRACE = 400; // lets the last typed letters arrive before locking
const FIELDS = ["artist", "title", "year"];

const ROOT = new URL("../", import.meta.url); // the game folder
const load = (name) => Bun.file(new URL(name, ROOT)).json();
const { version, author } = await load("package.json");
// U+2060: “Wi-Fi” does not break at the end of a line.
const texts = Object.fromEntries(await Promise.all(Object.keys(LANGUAGES).map(async (lang) => [lang, JSON.parse((await Bun.file(new URL(`lang/${lang}.json`, ROOT)).text()).replaceAll("Wi-Fi", "Wi-\u2060Fi"))])));
const say = Object.fromEntries(Object.entries(texts).map(([lang, all]) => [lang, translator(all, lang)]));
const local = say[systemLanguage()]; // this computer's language, for the terminal window
const PROGRAMS = [process.env.PATH, "/opt/homebrew/bin", "/usr/local/bin"].join(delimiter);
const HOWTO = { darwin: { ffmpeg: "brew install ffmpeg", cloudflared: "brew install cloudflared" }, win32: { ffmpeg: "winget install Gyan.FFmpeg", cloudflared: "winget install Cloudflare.cloudflared" } }[process.platform]
  ?? { ffmpeg: "https://ffmpeg.org/download.html", cloudflared: "https://github.com/cloudflare/cloudflared#installing-cloudflared" };
// A message meant for a screen is sent as a key and values: each device shows it in its own language.
const missing = (program) => ["error.program", { program, how: HOWTO[program] }];
const ffmpeg = Bun.which("ffmpeg", { PATH: PROGRAMS });
const catalogue = [...(await load("data/tracks.json")), ...(await load("data/films.json")), ...(await load("data/images.json")), ...(ffmpeg ? await load("data/videos.json") : [])];
const known = vocabulary(catalogue);

// Titles of each film or series, by Wikidata id (`q`): in English, in its original language if the game speaks it, and all others (`also`), only accepted as answers.
const foreign = await load("data/titles.json");
const works = new Map(); // a title offered in multiple choice leads back to its work
for (const track of catalogue) {
  if (foreign[track.q]) track.titles = [...new Set([...track.titles, ...Object.values(foreign[track.q]).flat()])];
  if (track.kind) works.set(track.kind + track.title, track);
}
// A French film keeps its French title on a device in French. Everywhere else, and for all other films, it is the English title.
const titleIn = (track, lang) => foreign[track?.q]?.[lang] ?? foreign[track?.q]?.en ?? track?.title;
// Displayed titles of the four options; two works with the same English title (“Chocolat”) keep their catalogue title.
function labels({ track, choices }, lang) {
  if (!track.kind || !choices) return;
  const names = choices.title.map((title) => titleIn(title === track.title ? track : works.get(track.kind + title), lang) ?? title);
  return Object.fromEntries(choices.title.map((title, i) => [title, names.indexOf(names[i]) === names.lastIndexOf(names[i]) ? names[i] : title]));
}

// ---------- History: a single file, next to the game, rewritten at each revealed answer ----------

const HISTORY = process.env.HISTORY ?? fileURLToPath(new URL("history.json", ROOT));
function readHistory() {
  if (!existsSync(HISTORY)) return [];
  try {
    const games = JSON.parse(readFileSync(HISTORY, "utf8"));
    if (!games.every((g) => Array.isArray(g.rounds))) throw new Error("not a history");
    return games;
  } catch {
    renameSync(HISTORY, `${HISTORY}.unreadable-${Date.now()}`); // set aside, never overwritten
    return [];
  }
}
const history = readHistory(); // from the oldest game to the most recent
const played = new Set(history.flatMap((g) => g.rounds.map((r) => r.id))); // avoids repeats, from one evening to the next

function remember() {
  const { id, teams, rounds, level, styles, multiple, solo, period, phase } = game;
  const entry = {
    id, version, level, styles, multiple, solo, period, count: rounds.filter((r) => !r.duel).length, finished: phase === "finished" || Boolean(current()?.duel),
    teams: teams.map(({ name, players, score, won }) => ({ name, players, score, won })),
    rounds: rounds.filter((r) => r.results).map(({ track: t, results, duel }) => ({ id: t.id, sort: medium(t), kind: t.kind, artist: t.artist, title: t.title, year: t.year, song: t.song, style: t.style, results, duel: duel?.teams })),
  };
  if (!entry.rounds.length) return;
  const at = history.findIndex((g) => g.id === id);
  history.splice(at < 0 ? history.length : at, 1, entry);
  // Written alongside then renamed: a power cut never leaves a half-filled file.
  try {
    writeFileSync(`${HISTORY}.tmp`, JSON.stringify(history));
    renameSync(`${HISTORY}.tmp`, HISTORY);
  } catch (e) {
    console.error(`  ${local("cli.historyFailed", { error: e.message })}`); // the game goes on
  }
}

// Films are stored there under their catalogue title; each reader gets them in their own language.
const byId = new Map(catalogue.map((t) => [t.id, t]));
const historyIn = (lang) => history.map((g) => ({ ...g, rounds: g.rounds.map((r) => ({
  ...r, title: r.kind && byId.has(r.id) ? titleIn(byId.get(r.id), lang) : r.title,
  results: r.kind && g.multiple ? r.results.map(({ answer, marks }) => ({ marks, answer: { ...answer, title: titleIn(works.get(r.kind + answer.title), lang) ?? answer.title } })) : r.results,
})) }));

const sockets = new Set();
let game = null;
let timer;

// ---------- Clips ----------

// Apple's public trailer, read on demand like Deezer clips: only the chosen passage is kept, for the duration of the round.
async function fetchVideo(track, seconds) {
  const { results } = await (await fetch(`https://itunes.apple.com/lookup?id=${track.apple}&country=${track.store}`, { signal: AbortSignal.timeout(12_000) })).json();
  const source = results?.[0]?.previewUrl;
  if (!source || !/^https:\/\/[\w.-]+\.apple\.com\//.test(source)) return null;
  const out = `${tmpdir()}/tubes-${crypto.randomUUID()}.mp4`;
  const fade = Math.min(5, seconds / 4);
  const child = Bun.spawn([ffmpeg, "-v", "error", "-nostdin", "-ss", String(track.start), "-i", source, "-t", String(seconds), "-map", "0:v:0", "-map", "0:a:0", "-map_metadata", "-1",
    "-vf", `fade=t=out:st=${seconds - 1.5}:d=1.5,format=yuv420p`, "-af", `loudnorm=I=-16:TP=-1.5,afade=t=out:st=${seconds - fade}:d=${fade}:curve=hsin`,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-c:a", "aac", "-ar", "44100", "-ac", "2", "-movflags", "+faststart", out], { stdout: "ignore", stderr: "ignore", timeout: 40_000 });
  try {
    return (await child.exited) === 0 ? { media: await Bun.file(out).arrayBuffer(), type: "video/mp4" } : null;
  } finally {
    rmSync(out, { force: true });
  }
}

// Songs and film scores come from Deezer; images and videos do not.
const fromDeezer = (track) => !track.image && !track.video;
// Deezer answered but no longer gives what is asked of it, unlike a connection that fails.
class Refused extends Error {}

async function fetchClip(track, seconds) {
  if (track.video) return fetchVideo(track, seconds);
  const signal = AbortSignal.timeout(12_000);
  if (track.image) {
    const response = await fetch(`https://image.tmdb.org/t/p/w1280${track.image}`, { signal });
    return response.ok ? { media: await response.arrayBuffer(), type: "image/jpeg" } : null;
  }
  // Deezer clip URLs expire after a few minutes: a new one is requested each round.
  const reply = await fetch(`https://api.deezer.com/track/${track.id}`, { signal });
  const info = await reply.json().catch(() => null);
  // Code 800: that particular track no longer exists, another replaces it. Any other error affects Deezer as a whole.
  if (!reply.ok || !info || (info.error && info.error.code !== 800)) throw new Refused(`Deezer: ${info?.error?.message ?? reply.status}`);
  if (!info.preview) return null;
  const response = await fetch(info.preview, { signal });
  if (!response.ok) return null;
  return { media: await response.arrayBuffer(), type: "audio/mpeg", cover: info.album?.cover_big ?? "" };
}

// Loads clip n; a track that became unavailable is replaced by another of the same genre, period and tier.
async function prepare(g, n) {
  const round = g.rounds[n];
  if (!round || round.clip === "ok" || round.clip === "loading") return;
  round.clip = "loading";
  let failure = "refused"; // every attempt got a reply, but no clip
  try {
    for (let attempt = 0; attempt < 6; attempt++) {
      const clip = await fetchClip(round.track, g.times[0]);
      if (clip) {
        Object.assign(round, clip, { clip: "ok", choices: g.multiple && choices(round.track, catalogue, g.level, g.period) });
        break;
      }
      const taken = g.rounds.map((r) => r.track);
      round.track = drawTrack(g.pool, {
        style: round.track.style,
        tier: round.track.tier,
        sort: medium(round.track),
        used: new Set(taken.map((t) => t.id)),
        played,
        artists: new Set(taken.map(mainArtist)),
      }) ?? round.track;
    }
  } catch (error) {
    if (!(error instanceof Refused)) failure = "unreachable";
    console.error(`  ${local("cli.clipFailed", { error: error.message })}`);
  }
  if (round.clip !== "ok") Object.assign(round, { clip: "error", failed: fromDeezer(round.track) ? failure : "other" });
  if (g === game && g.rounds[g.index] === round) broadcast(); // the round may have changed position during loading
}

// ---------- Game ----------

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I or O, mistaken for 1 and 0

function newCode(taken) {
  let code;
  do code = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => ALPHABET[n % ALPHABET.length]).join("");
  while (taken.has(code));
  taken.add(code);
  return code;
}

const within = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
const cleanName = (name) => String(name ?? "").trim().slice(0, 24);
const newTeam = (name, players, code) => ({ name, players, code, score: 0, answer: {}, submitted: false, marks: null });
const onlineCodes = () => new Set([...sockets].map((s) => s.data.code));

// Teams: the host sets them up, each has its code. Solo: each player signs up from their phone.
function createGame({ solo, multiple, teams, styles, count, level, from, to, clip, answer }, ws) {
  if (!solo && (!Array.isArray(teams) || teams.length < 1 || teams.length > 6)) return ["error.teams", { n: 6 }];
  if (!Array.isArray(styles)) return ["error.genres"];
  styles = [...new Set(styles)].filter((s) => STYLES.includes(s));
  if (!styles.length) return ["error.genres"];
  if (!within(count, 10, 100)) return ["error.rounds"];
  if (!within(from, FIRST_YEAR, LAST_YEAR) || !within(to, from, LAST_YEAR)) return ["error.period", { from: String(FIRST_YEAR), to: String(LAST_YEAR) }];
  if (!within(clip, 10, 30) || !within(answer, 10, 60)) return ["error.times"];
  if (!Object.hasOwn(LEVELS, level)) return ["error.level"];

  const pool = catalogue.filter((t) => styles.includes(t.style) && t.year >= from && t.year <= to);
  if (pool.length < count) return ["error.few", { n: pool.length }];
  const session = drawSession(pool, { styles, count, level, played });
  // From one game to the next, connected phones stay in their team, or keep their name.
  const before = Boolean(game?.solo) === Boolean(solo) ? game?.teams ?? [] : [];
  const taken = new Set(before.map((t) => t.code));
  const online = onlineCodes();
  clearTimeout(timer);
  game = {
    id: new Date().toISOString(),
    phase: "lobby",
    solo: Boolean(solo),
    multiple: Boolean(multiple),
    level,
    styles,
    period: [from, to],
    pool,
    times: [clip, answer],
    index: -1,
    startedAt: 0,
    rounds: session.map((track) => ({ track, clip: "idle" })),
    teams: solo
      ? before.filter((t) => online.has(t.code)).map((t) => newTeam(t.name, 1, t.code))
      : teams.map((team, i) => newTeam(cleanName(team?.name) || say[ws.data.lang]("team.n", { n: i + 1 }), Math.min(20, Math.max(1, Math.trunc(Number(team?.players)) || 1)), before[i]?.code ?? newCode(taken))),
  };
  prepare(game, 0);
}

// A player joins a solo game; returns an error if refused.
function enter(ws, message) {
  if (!game?.solo || ["setup", "finished"].includes(game.phase)) return ["error.wait"];
  if (game.teams.some((t) => t.code === ws.data.code)) return; // double tap on the button
  const name = cleanName(message.name);
  if (!name) return ["error.name"];
  let player = game.teams.find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (player && onlineCodes().has(player.code)) return ["error.taken"];
  if (!player) {
    if (current()?.duel) return ["error.wait"]; // nobody new during a tie-break
    // When full, a newcomer takes the seat of someone who left without scoring. Same number: results are stored by seat.
    const online = onlineCodes();
    const seat = game.teams.length < MAX_PLAYERS ? game.teams.length : game.teams.findIndex((t) => !t.score && !online.has(t.code));
    if (seat < 0) return ["error.full", { n: MAX_PLAYERS }];
    player = newTeam(name, 1, newCode(new Set(game.teams.map((t) => t.code))));
    game.teams[seat] = player;
    for (const round of game.rounds) if (round.results?.[seat]) round.results[seat] = { answer: {}, marks: {} };
    if (game.phase === "revealed") {
      player.marks = mark(player).marks;
      current().results[seat] = { answer: player.answer, marks: player.marks };
    }
  }
  ws.data.code = player.code;
  ws.send(JSON.stringify({ type: "welcome", code: player.code }));
}

function setPhase(phase, delay, then) {
  clearTimeout(timer);
  game.phase = phase;
  if (delay) timer = setTimeout(then, delay);
  broadcast();
}

const current = () => game.rounds[game.index];
// A tie-break only asks for the title.
function mark({ answer }) {
  const { track, duel } = current();
  if (!game.multiple && !duel) return correct(track, answer, known);
  const marks = (game.multiple ? judgeChoice : judge)(track, answer, known);
  return { answer, marks: duel ? { title: marks.title } : marks };
}
const running = () => ["playing", "answering"].includes(game?.phase);
// A phone that is off or gone does not hold up the others.
const inRound = (team) => !current()?.duel || current().duel.teams.includes(game.teams.indexOf(team)); // a tie-break is for the tied only
const present = () => game.teams.filter((t) => inRound(t) && onlineCodes().has(t.code));
const everyoneDone = () => present().length > 0 && present().every((t) => t.submitted);

function end() {
  if (game.phase === "revealed" && current().duel) {
    const winner = game.teams[duelWinner(current().duel)];
    if (winner) winner.won = true; // same score as the others, but first
  }
  setPhase("finished");
  remember();
}

function startRound() {
  for (const team of game.teams) Object.assign(team, { answer: {}, submitted: false, marks: null });
  setPhase("ready");
  prepare(game, game.index).then(() => prepare(game, game.index + 1));
}

// Tie-break: one more clip for those tied for first place, won by whoever sends the right title first.
// The order of sending decides; the host's corrections count, even for someone who sent nothing.
const duelWinner = ({ teams, order }) => [...order, ...teams].find((i) => game.teams[i].marks?.title);

// Once the tracks of the game are used up, they come back.
function addDuel(teams) {
  const used = new Set(game.rounds.map((r) => r.track.id));
  const fresh = game.pool.filter((t) => !used.has(t.id));
  const [track] = drawSession(fresh.length ? fresh : game.pool, { styles: game.styles, count: 1, level: game.level, played });
  if (!track) return end();
  game.rounds.push({ track, clip: "idle", duel: { teams, order: [] } });
  game.index = game.rounds.length - 1;
  startRound();
}

// Time is up: what is written counts as submitted. Not in a tie-break, where only what was sent counts.
function validateAll() {
  if (current().duel) return;
  for (const team of game.teams) team.submitted ||= FIELDS.some((f) => team.answer[f]?.trim());
}
function lock() {
  validateAll();
  setPhase("locked");
}

// The screen that plays the music: the chosen one, else this computer, else the first one opened.
let chosen;
const screens = () => [...sockets].filter((s) => s.data.host);
const speaker = () => screens().find((s) => s.data.screen === chosen) ?? screens().find((s) => s.data.here) ?? screens()[0];

const hostActions = {
  create: (message, ws) => createGame(message, ws),
  next() {
    if (!["lobby", "revealed"].includes(game?.phase) || !game.teams.length) return;
    const duel = current()?.duel;
    if (duel && duelWinner(duel) === undefined) return addDuel(duel.teams); // nobody found it: another clip
    if (duel || game.index + 1 >= game.rounds.length) return end();
    game.index++;
    startRound();
  },
  tiebreak() {
    if (game?.phase !== "finished") return;
    const tied = ranking(game.teams).filter((t) => t.rank === 1).map((t) => t.i);
    if (tied.length > 1) return addDuel(tied);
  },
  retry() {
    if (game?.phase === "ready") prepare(game, game.index);
  },
  // The track will not load: this round is skipped. If it comes from Deezer, play goes on without Deezer: the rounds that depend on it
  // become images and videos when the game includes films and series, and disappear otherwise.
  drop() {
    if (game?.phase !== "ready" || current().clip !== "error") return;
    const { duel, failed: why } = current();
    if (duel) {
      if (why !== "other") {
        const others = game.pool.filter((t) => !fromDeezer(t));
        if (!others.length) return end(); // songs only: the tie stays, to be played once Deezer answers
        game.pool = others;
      }
      return addDuel(duel.teams); // another clip; the one that failed stays out of the draw
    }
    const [failed, ...rest] = game.rounds.splice(game.index);
    if (failed.failed === "other") game.rounds.push(...rest);
    else {
      const used = new Set([...game.rounds, failed, ...rest].map((r) => r.track.id));
      game.pool = game.pool.filter((t) => !fromDeezer(t));
      for (const round of [failed, ...rest]) {
        if (!fromDeezer(round.track) || round.clip === "ok") {
          game.rounds.push(round); // already loaded: it gets played
          continue;
        }
        const artists = new Set(game.rounds.map((r) => mainArtist(r.track)));
        const track = drawTrack(game.pool, { style: "screen", tier: round.track.tier, sort: game.rounds.length % 2 ? "video" : "image", used, played, artists });
        if (!track) continue;
        used.add(track.id);
        game.rounds.push({ track, clip: "idle" });
      }
    }
    if (game.index < game.rounds.length) {
      setPhase("ready");
      prepare(game, game.index).then(() => prepare(game, game.index + 1));
      return;
    }
    game.index--;
    if (game.rounds.some((r) => r.results)) return end();
    hostActions.reset(); // nothing was played: back to the settings
    if (failed.failed === "other") return;
    broadcast();
    return ["error.noDeezer"];
  },
  started() {
    if (game?.phase !== "ready" || current().clip !== "ok") return;
    played.delete(current().track.id); // replayed: it becomes the most recent again
    played.add(current().track.id);
    game.startedAt = Date.now();
    const [clip, answer] = game.times;
    setPhase("playing", clip * 1000, () => setPhase("answering", answer * 1000 + GRACE, lock));
  },
  reveal() {
    if (game?.phase !== "locked" && !(running() && everyoneDone())) return;
    validateAll();
    const { duel } = current();
    for (const team of game.teams) {
      if (!inRound(team)) continue;
      if (duel && !team.submitted) team.answer = {}; // a draft that was never sent does not count
      Object.assign(team, mark(team));
      if (!duel) team.score += FIELDS.filter((f) => team.marks[f]).length;
    }
    current().results = game.teams.map(({ answer, marks }) => ({ answer, marks: marks ?? {} })); // the same objects: a correction by the host carries over to them
    remember();
    setPhase("revealed");
  },
  // Reveal without waiting for time to run out, even if someone has not submitted.
  skip() {
    if (!running()) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      lock();
      hostActions.reveal();
    }, GRACE);
  },
  // Removes a player who signed up by mistake.
  kick({ team: i }) {
    if (game?.solo && game.phase === "lobby" && game.teams[i]) game.teams.splice(i, 1);
  },
  // Refereeing: the host fixes a point wrongly given or refused.
  toggle({ team: i, field }) {
    const team = game?.teams[i];
    if (game?.phase !== "revealed" || !Object.hasOwn(team?.marks ?? {}, field)) return;
    team.marks[field] = !team.marks[field];
    if (!current().duel) team.score += team.marks[field] ? 1 : -1;
    remember();
  },
  finish() {
    if (game && game.phase !== "lobby") end();
  },
  reset() {
    clearTimeout(timer);
    if (game) game.phase = "setup";
  },
  // The clip can be started from any main screen, but the music only comes out of one.
  play() {
    if (game?.phase === "ready" && current().clip === "ok") speaker()?.send(JSON.stringify({ type: "play" }));
  },
  blocked() {
    for (const s of sockets) if (s.data.host && s !== speaker()) s.send(JSON.stringify({ type: "blocked" }));
  },
  sound(message, ws) {
    chosen = ws.data.screen;
  },
  internet({ on, password: wanted }) {
    password = cleanName(wanted);
    if (!on) closeTunnel();
    else if (!["starting", "on"].includes(tunnel.status)) openTunnel();
  },
};

const teamActions = {
  draft(team, message) {
    if (!running() || team.submitted) return;
    for (const f of FIELDS) team.answer[f] = String(message[f] ?? "").slice(0, 120);
    team.answer.year = digitsOnly(team.answer.year).slice(0, 4);
    if (game.multiple) for (const f of FIELDS) if (!current().choices[f].includes(team.answer[f])) team.answer[f] = ""; // only one of the four options
  },
  submit(team, message) {
    const duel = current()?.duel;
    if (duel && team.submitted) return; // one try per clip
    teamActions.draft(team, message);
    if (!running() || (duel && !team.answer.title.trim())) return; // in a tie-break, an empty tap does not use up the try
    team.submitted = true;
    if (!duel) return;
    duel.order.push(game.teams.indexOf(team));
    if (!mark(team).marks.title) return;
    lock(); // the right title: the clip is over for everyone
    hostActions.reveal();
  },
  edit(team) {
    if (running() && !current().duel) team.submitted = false;
  },
};

// ---------- Views sent to the screens (never the solution before the reveal) ----------

function view(ws) {
  const { host, code, lang } = ws.data;
  const master = host && { join: joinUrls, key: KEY, sound: ws === speaker(), screens: screens().length, internet: { status: tunnel.status, url: tunnel.url, error: tunnel.error, password } };
  if (!game || game.phase === "setup") return { type: "state", phase: "setup", ...(host && { setup: setupInfo, ...master }) };
  const me = game.teams.findIndex((t) => t.code === code);
  if (!host && me < 0) return { type: "unknown", solo: game.solo };
  const revealed = game.phase === "revealed";
  const online = onlineCodes();
  const round = current();
  const duel = round?.duel;
  return {
    type: "state",
    phase: game.phase,
    solo: game.solo,
    times: game.times,
    round: game.index + 1,
    count: game.rounds.filter((r) => !r.duel).length,
    ...(duel && { duel: game.rounds.filter((r) => r.duel && (r.clip !== "error" || r === round)).length, ...(revealed && { winner: duelWinner(duel) }) }),
    level: game.level,
    kind: round?.track.kind, // "film" or "series": changes the field names, without giving anything away
    image: Boolean(round?.track.image),
    video: Boolean(round?.track.video),
    multiple: game.multiple,
    ...(running() && game.multiple && { choices: round.choices, labels: labels(round, lang) }), // not before the clip starts
    elapsed: running() ? Date.now() - game.startedAt : 0,
    track: revealed ? { artist: round.track.artist, title: titleIn(round.track, lang), year: round.track.year, style: round.track.style, ...(medium(round.track) !== "music" ? { with: round.track.by.slice(0, 4) } : { song: round.track.song }), ...(host && { cover: round.track.image ? `/image?n=${game.index + 1}` : round.cover }) } : null,
    teams: game.teams.map((t, i) => ({
      name: t.name, players: t.players, score: t.score, won: t.won, submitted: t.submitted, online: online.has(t.code),
      ...(duel && { duel: duel.teams.includes(i) }),
      ...(host && { code: t.code }),
      ...(revealed && { marks: t.marks, answer: { ...t.answer, title: labels(round, lang)?.[t.answer.title] ?? t.answer.title } }),
    })),
    ...(host ? { clip: round?.clip, failed: round?.failed, done: running() && everyoneDone(), ...master } : { me, answer: game.teams[me].answer }),
  };
}

function broadcast() {
  for (const ws of sockets) ws.send(JSON.stringify(view(ws)));
}

// ---------- Network ----------

const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const file = (name) => new Response(Bun.file(new URL(`public/${name}`, ROOT)), { headers: { "cache-control": "no-cache" } });
const PUBLIC = Object.fromEntries(["style.css", "common.js", "i18n.js", "play.js", "host.js", "qr.js", "jost.ttf", "tmdb.svg"].map((name) => [`/${name}`, name]));

// A device's language: the one chosen on it, otherwise its browser's.
function languageOf(request) {
  const chosen = (request.headers.get("cookie") ?? "").match(/(?:^|; *)lang=([\w-]+)/)?.[1];
  return Object.hasOwn(LANGUAGES, chosen) ? chosen : chooseLanguage(request.headers.get("accept-language")?.slice(0, 200)); // a huge header costs time
}

const count = (sort) => catalogue.filter((t) => (t.kind ? medium(t) : "song") === sort).length;
const FACTS = { version, author, file: HISTORY, url: `${REPOSITORY}/issues`, email: CONTACT, n: MAX_PLAYERS, total: catalogue.length, songs: count("song"), music: count("music"), images: count("image"), videos: count("video") };

// The main screen shows CHANGELOG.md as it is written (in English), without the note above the newest version.
const CHANGELOG = esc(await Bun.file(new URL("CHANGELOG.md", ROOT)).text())
  .replace(/^[\s\S]*?(?=^## )/m, "")
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/`(.+?)`/g, "<code>$1</code>")
  .replace(/^## (.*)$/gm, "<h3>$1</h3>")
  .replace(/^- (.*)$/gm, "<li>$1</li>")
  .replace(/(<li>.*<\/li>\r?\n?)+/g, "<ul>$&</ul>")
  .replace(/^(?!<|$)(.+)$/gm, "<p>$1</p>");

// Pages are written in the device's language: each key in {{…}} becomes its sentence, and the scripts receive all the others.
async function page(name, lang) {
  const html = (await Bun.file(new URL(`public/${name}`, ROOT)).text())
    .replace(/\{\{([\w.]+)\}\}/g, (_, key) => esc(say[lang](key, FACTS)).replace(FACTS.url, (url) => `<a href="${url}" target="_blank" rel="noopener">${url}</a>`).replace(FACTS.email, (email) => `<a href="mailto:${email}">${email}</a>`))
    .replace("%LANG%", lang).replace("%DIR%", lang === "ar" ? "rtl" : "ltr")
    .replace("%LANGUAGES%", Object.entries(LANGUAGES).map(([code, own]) => `<option value="${code}" lang="${code}"${code === lang ? " selected" : ""}>${own}</option>`).join(""))
    .replace("%TEXTS%", () => JSON.stringify(texts[lang]).replaceAll("<", "\\u003c"))
    .replace("%CHANGELOG%", () => CHANGELOG);
  return new Response(html, { headers: { "content-type": "text/html;charset=utf-8", "cache-control": "no-cache" } });
}

// The main screen opens on this computer via localhost, or on a device that scanned the secret key (an iPad); all others get the player page.
const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(12))).toString("base64url"); // new at each launch, short enough to fit in a QR code
const hasKey = (request) => (request.headers.get("cookie") ?? "").split(/; */).includes(`master=${KEY}`);
const isHere = (request, server) =>
  LOOPBACK.has(server.requestIP(request)?.address) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(request.headers.get("host") ?? "");

function answer(request, server, { here = false, outside = false }) {
  const url = new URL(request.url);
  const host = here || hasKey(request);
  // The key moves from the URL to a cookie, so it does not stay displayed or in the history.
  if (url.pathname === "/" && url.searchParams.get("m") === KEY) return new Response(null, { status: 302, headers: { location: "/", "cache-control": "no-store", "set-cookie": `master=${KEY}; Path=/; HttpOnly; SameSite=Lax` } });
  if (url.pathname === "/ws") {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host") && !(outside && origin === tunnel.url)) return new Response("Origin refused", { status: 403 });
    const asHost = url.searchParams.has("host");
    if (asHost && !host) return new Response("Main screen only", { status: 403 });
    const wanted = url.searchParams.get("lang");
    // Through the tunnel every visitor comes from this computer: Cloudflare gives their address in a header.
    const from = outside ? request.headers.get("cf-connecting-ip") ?? "" : server.requestIP(request)?.address;
    const data = { from, lang: Object.hasOwn(LANGUAGES, wanted) ? wanted : languageOf(request), host: asHost, here, outside: outside && !host, screen: url.searchParams.get("host"), code: asHost ? null : (url.searchParams.get("code") ?? "").toUpperCase().slice(0, 4) };
    return server.upgrade(request, { data }) ? undefined : new Response("WebSocket expected", { status: 400 });
  }
  if (url.pathname === "/clip") {
    const { media, type } = (host && game && current()) || {};
    return media ? new Response(media, { headers: { "content-type": type, "cache-control": "no-store" } }) : new Response(null, { status: 404 });
  }
  if (url.pathname === "/history") return host ? Response.json(historyIn(languageOf(request)), { headers: { "cache-control": "no-store" } }) : new Response("Main screen only", { status: 403 });
  if (url.pathname === "/version") return Response.json({ name: "tubes-et-bobines", version });
  if (url.pathname === "/image") {
    // Requested by round number, and only once the round has started: the URL gives nothing away.
    const shown = ["playing", "answering", "locked", "revealed"].includes(game?.phase) && current().track.image && Number(url.searchParams.get("n")) === game.index + 1;
    return shown ? new Response(current().media, { headers: { "content-type": current().type, "cache-control": "no-store" } }) : new Response(null, { status: 404 });
  }
  if (url.pathname === "/") return page(host ? "host.html" : "play.html", languageOf(request));
  if (url.pathname === "/play") return page("play.html", languageOf(request));
  return PUBLIC[url.pathname] ? file(PUBLIC[url.pathname]) : new Response("Not found", { status: 404 });
}

// What a phone or the main screen asks for.
function receive(ws, message) {
  if (typeof message?.type !== "string") return;
  if (!sockets.has(ws)) return message.type === "password" && unlock(ws, message.password); // not admitted yet, or replaced
  if (ws.data.host) {
    if (!Object.hasOwn(hostActions, message.type)) return;
    const error = hostActions[message.type](message, ws);
    if (error) return ws.send(JSON.stringify({ type: "error", error }));
    return broadcast();
  }
  if (message.type === "enter") {
    const error = enter(ws, message);
    return error ? ws.send(JSON.stringify({ type: "refused", error })) : broadcast();
  }
  const team = game?.teams.find((t) => t.code === ws.data.code);
  if (!team || !inRound(team) || !Object.hasOwn(teamActions, message.type)) return;
  teamActions[message.type](team, message);
  if (message.type !== "draft") broadcast();
}

const options = {
  hostname: process.env.HOST ?? "::",
  development: false, // an error page never shows source lines or file paths
  fetch: (request, server) => answer(request, server, { here: isHere(request, server) }),
  websocket: {
    idleTimeout: 30,
    maxPayloadLength: 16 * 1024,
    open(ws) {
      if (ws.data.outside && password) ws.send(JSON.stringify({ type: "password" }));
      else admit(ws);
    },
    close(ws) {
      if (sockets.delete(ws)) broadcast();
    },
    message(ws, raw) {
      // A crafted message (a name that is not text…) must never stop the game.
      try {
        receive(ws, JSON.parse(raw));
      } catch (error) {
        if (!(error instanceof SyntaxError)) console.error(`  ${error.message}`);
      }
    },
  },
};

function listen() {
  for (const port of PORTS)
    try {
      return Bun.serve({ ...options, port });
    } catch (error) {
      if (port === PORTS.at(-1)) throw error;
    }
}

// Wrong passwords and team codes are counted per device, so that a prankster only locks themself out, with a ceiling
// for everyone together against a guesser that keeps changing address: 30 a minute per device, 100 in all.
function guesses() {
  let wrong = []; // [when, device] over the last minute
  return {
    over(from) {
      wrong = wrong.filter(([at]) => at > Date.now() - 60_000);
      return wrong.length >= 100 || wrong.filter(([, by]) => by === from).length >= 30;
    },
    add: (from) => wrong.push([Date.now(), from]),
  };
}
const badCodes = guesses();
const badPasswords = guesses();

function admit(ws) {
  const { data } = ws;
  // A code that leads to no team counts as a guess; past the limit, none is looked up.
  if (data.code) {
    if (badCodes.over(data.from)) data.code = "";
    else if (!game?.teams.some((t) => t.code === data.code)) badCodes.add(data.from);
  }
  // Only one phone answers per team or per player: the last one connected takes over.
  if (ws.data.code)
    for (const other of sockets)
      if (other.data.code === ws.data.code) {
        sockets.delete(other);
        other.send(JSON.stringify({ type: "replaced" }));
        other.close();
      }
  sockets.add(ws);
  broadcast();
}

// Password asked of players coming from the Internet. Case and surrounding spaces do not matter.
let password = "";
function unlock(ws, given) {
  if (!ws.data.outside) return;
  const refuse = (error) => ws.send(JSON.stringify({ type: "password", error }));
  if (badPasswords.over(ws.data.from)) return refuse(["error.attempts"]);
  if (password && String(given ?? "").trim().toLowerCase() !== password.toLowerCase()) {
    badPasswords.add(ws.data.from);
    return refuse(["error.password"]);
  }
  admit(ws);
}

// ---------- Internet access, for players on 4G/5G: opened and closed from the main screen ----------

const UNREACHABLE = ["error.unreachable"];
let tunnel = { status: "off" }; // off, starting, on or error

function closeTunnel(error) {
  const { child, door } = tunnel;
  tunnel = error ? { status: "error", error } : { status: "off" };
  child?.kill();
  door?.stop(true);
  broadcast();
}

async function openTunnel() {
  const program = Bun.which("cloudflared", { PATH: PROGRAMS });
  if (!program) return closeTunnel(missing("cloudflared"));
  // The Internet comes in through a separate door: cloudflared runs on this computer, but its visitors must never pass for it.
  const door = Bun.serve({ ...options, hostname: "127.0.0.1", port: 0, fetch: (request, server) => answer(request, server, { outside: true }) });
  const child = Bun.spawn([program, "tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${door.port}`], { stdin: "ignore", stdout: "ignore", stderr: "pipe" });
  const mine = (tunnel = { status: "starting", child, door });
  const giveUp = setTimeout(() => tunnel === mine && mine.status === "starting" && closeTunnel(UNREACHABLE), 60_000);
  let log = "";
  const decoder = new TextDecoder();
  for await (const chunk of child.stderr) {
    if (mine.url) continue; // keep reading, otherwise cloudflared ends up blocking
    log += decoder.decode(chunk, { stream: true });
    const url = log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0];
    if (url && log.includes("Registered tunnel connection")) {
      mine.url = url;
      // An address scanned before it is in the Internet's directory would stay “unknown” there for a minute: give it time to get there.
      setTimeout(() => {
        if (tunnel !== mine) return;
        mine.status = "on";
        broadcast();
      }, 5000);
    }
  }
  clearTimeout(giveUp);
  if (tunnel !== mine) return;
  if (mine.url) closeTunnel(["error.cut"]);
  else if (log.includes("429")) closeTunnel(["error.busy"]);
  else closeTunnel(UNREACHABLE);
}

process.on("exit", () => tunnel.child?.kill());
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => process.exit());

const server = listen();
const suffix = server.port === 80 ? "" : `:${server.port}`;
const lan = lanAddress(networkInterfaces());
// A .local name is easier to type than digits, but only Macs reliably broadcast it.
const name = process.platform === "darwin" ? `${Bun.spawnSync(["/usr/sbin/scutil", "--get", "LocalHostName"]).stdout.toString().trim().toLowerCase()}.local` : lan ?? hostname();
const joinUrls = { name: `http://${name}${suffix}`, ip: lan && lan !== name ? `http://${lan}${suffix}` : null };
const stock = {}; // tracks available by genre and year, so the settings screen can count them live
for (const t of catalogue) (stock[t.style] ??= {})[t.year] = (stock[t.style][t.year] ?? 0) + 1;
const setupInfo = { stock, years: [FIRST_YEAR, LAST_YEAR], styles: STYLES, levels: Object.keys(LEVELS) };

const bold = (text) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[1m${text}\x1b[0m` : text);
const lines = [[local("cli.main"), localUrl(server.port)], [local("cli.phones"), joinUrls.name], ...(joinUrls.ip ? [["", joinUrls.ip]] : [])];
const wide = Math.max(...lines.map(([label]) => Bun.stringWidth(label)));
console.log(lines.map(([label, url]) => `  ${label}${" ".repeat(wide - Bun.stringWidth(label))}  ${bold(url)}`).join("\n"));
if (!ffmpeg) console.log(`\n  ${local("cli.noVideo")} ${local(...missing("ffmpeg"))}`);
console.log(`\n  ${local("cli.keep")}\n`);
export const { port } = server;

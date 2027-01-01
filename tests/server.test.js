// Plays real games against the server (Internet required for the clips), with the shortest durations. About thirty seconds.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { LANGUAGES } from "../public/i18n.js";
import { qrMatrix } from "../public/qr.js";
import { ranking } from "../public/common.js";

const ROOT = new URL("../", import.meta.url); // the game folder

const PORT = 4399;
const HTTP = `http://127.0.0.1:${PORT}`;
let server;
const fake = mkdtempSync(join(tmpdir(), "blindtest-")); // fake cloudflared (a script, so not on Windows): writes down the door it is given, without opening anything on the Internet

beforeAll(async () => {
  await Bun.write(join(fake, "cloudflared"), `#!/bin/sh\necho "$4" > "${fake}/door"\necho "https://fake-blindtest.trycloudflare.com Registered tunnel connection" >&2\nexec sleep 100\n`);
  chmodSync(join(fake, "cloudflared"), 0o755);
  server = Bun.spawn(["bun", "src/server.js"], { cwd: join(import.meta.dir, ".."), env: { ...process.env, PATH: `${fake}${delimiter}${process.env.PATH}`, HOST: "127.0.0.1", PORT: String(PORT), HISTORY: join(fake, "history.json") }, stdout: "ignore" });
  for (let i = 0; i < 50; i++) if (await fetch(HTTP).then(() => true, () => false)) return;
    else await Bun.sleep(100);
});
afterAll(async () => {
  server.kill();
  await server.exited;
  rmSync(fake, { recursive: true });
});

function client(query, options, base = HTTP) {
  const ws = new WebSocket(`${base.replace("http", "ws")}/ws?${query}`, options);
  const log = [];
  ws.onmessage = (e) => log.push(JSON.parse(e.data));
  return {
    ws, log,
    send: async (type, data) => {
      ws.send(JSON.stringify({ type, ...data }));
      await Bun.sleep(60);
      await fetch(`${base}/version`).catch(() => {}); // a busy server answers once it is done: on a slow machine, 60 ms is not enough
      await Bun.sleep(10);
    },
    get last() { return log.at(-1); },
    async until(check, ms = 15_000) {
      for (const end = Date.now() + ms; Date.now() < end; await Bun.sleep(20)) if (log.length && check(log.at(-1))) return log.at(-1);
      throw new Error(`Expected message not received; last message: ${JSON.stringify(log.at(-1))}`);
    },
  };
}

test("access: the main screen stays reserved for this computer", async () => {
  expect((await fetch(`${HTTP}/ws?host`, { headers: { host: "mbp.local" } })).status).toBe(403);
  expect((await fetch(`${HTTP}/ws?host`, { headers: { origin: "http://evil.example" } })).status).toBe(403);
  expect(await (await fetch(HTTP, { headers: { host: "mbp.local" } })).text()).not.toContain("host.js");
  expect((await fetch(`${HTTP}/tracks.json`)).status).toBe(404);
  const { version } = await Bun.file(new URL("package.json", ROOT)).json();
  for (const host of ["localhost", "mbp.local"]) expect(await (await fetch(HTTP, { headers: { host } })).text()).toContain(`Version ${version}`);
  expect((await fetch(`${HTTP}/clip`, { headers: { host: "mbp.local" } })).status).toBe(404);
  // The main screen shows CHANGELOG.md: a version pushed without its entry fails here.
  const log = (await (await fetch(HTTP)).text()).split('id="changelog"')[1].split("</dialog>")[0];
  expect(log.match(/<h3>([\d.]+) \(/)?.[1]).toBe(version);
  expect(log).not.toMatch(/\*\*|`|%CHANGELOG%/);
});

test("a crafted message or request neither stops the server nor shows its files", async () => {
  const host = client("host=crafted");
  await host.until((m) => m.phase);
  await host.send("create", { solo: true, styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
  const phone = client("code=");
  await phone.until((m) => m.solo);
  await phone.send("enter", { name: { toString: 1 } }); // a "name" that cannot be turned into text
  await phone.send("enter", { name: "Still here" });
  expect(phone.last.phase).toBe("lobby");
  const page = await fetch(`${HTTP}/ws`, { headers: { origin: "null" } });
  expect(await page.text()).not.toContain("server.js");
  await host.send("reset");
  for (const c of [phone, host]) c.ws.close();
});

test("iPad: the secret key, and only it, opens the main screen; the music comes out of one device only", async () => {
  const mac = client("host=mac");
  const { key } = await mac.until((m) => m.phase);
  const lan = { host: "mbp.local" };
  const wrong = await fetch(`${HTTP}/?m=${"0".repeat(16)}`, { headers: lan, redirect: "manual" });
  expect([wrong.status, wrong.headers.get("set-cookie")]).toEqual([200, null]);
  expect((await fetch(`${HTTP}/ws?host`, { headers: { ...lan, cookie: "master=undefined" } })).status).toBe(403);
  const right = await fetch(`${HTTP}/?m=${key}`, { headers: lan, redirect: "manual" });
  expect([right.status, right.headers.get("location")]).toEqual([302, "/"]);
  expect(qrMatrix(`https://${"x".repeat(60)}.trycloudflare.com/?m=${key}`)).not.toBeNull(); // fits in a QR code even with a long address
  const cookie = right.headers.get("set-cookie").split(";")[0];
  expect(await (await fetch(HTTP, { headers: { ...lan, cookie } })).text()).toContain("host.js");

  const phone = client("code=");
  await phone.until((m) => m.phase || m.type);
  expect(JSON.stringify(phone.log)).not.toContain(key);
  phone.ws.close();

  const ipad = client("host=ipad", { headers: { ...lan, cookie } });
  await ipad.until((m) => m.screens === 2);
  await mac.until((m) => m.screens === 2);
  expect([mac.last.sound, ipad.last.sound]).toEqual([true, false]);
  await ipad.send("create", { teams: [{ name: "A", players: 1 }], styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
  await ipad.send("next");
  await ipad.until((m) => m.clip === "ok");
  await ipad.send("play"); // started from the iPad, played by the Mac
  expect([mac, ipad].map((s) => s.log.some((m) => m.type === "play"))).toEqual([true, false]);
  await ipad.send("sound");
  expect([mac.last.sound, ipad.last.sound]).toEqual([false, true]);
  ipad.ws.close();
  await mac.until((m) => m.screens === 1 && m.sound);
  await mac.send("reset");
  mac.ws.close();
});

test.skipIf(process.platform === "win32")("4G/5G: separate door, password before anything else, limited attempts", async () => {
  const mac = client("host=mac");
  await mac.until((m) => m.phase);
  await mac.send("create", { solo: true, styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
  await mac.send("internet", { on: true, password: " Sunshine " });
  let door = "";
  for (let i = 0; i < 50 && !door; i++) (door = await Bun.file(join(fake, "door")).text().then((t) => t.trim(), () => "")) || (await Bun.sleep(50));
  expect((await fetch(`${door}/ws?host`, { headers: { host: "localhost" } })).status).toBe(403); // coming from the Internet: never taken for this computer
  expect(await (await fetch(door, { headers: { host: "localhost" } })).text()).not.toContain("host.js");

  const site = "https://fake-blindtest.trycloudflare.com"; // what a real browser sends, whether or not the tunnel keeps the original host name
  for (const host of ["fake-blindtest.trycloudflare.com", "127.0.0.1"]) expect((await fetch(`${door}/ws?code=`, { headers: { origin: site, host } })).status).toBe(400); // let in, only the WebSocket is missing
  expect((await fetch(`${door}/ws?code=`, { headers: { origin: "https://evil.example" } })).status).toBe(403);
  expect((await fetch(`${HTTP}/ws?code=`, { headers: { origin: site } })).status).toBe(403);
  const phone = client("code=", { headers: { origin: site } }, door);
  await phone.until((m) => m.type === "password");
  await phone.send("enter", { name: "Pirate" });
  await phone.send("password", { password: "moon" });
  expect(phone.log).toEqual([{ type: "password" }, { type: "password", error: ["error.password"] }]);
  expect(mac.last.teams).toEqual([]);
  await phone.send("password", { password: "sunshine" });
  await phone.send("enter", { name: "Zoé" });
  expect(phone.last).toMatchObject({ phase: "lobby", me: 0 });

  const wifi = client("code="); // Wi-Fi stays without a password
  await wifi.until((m) => m.type === "unknown");
  const pirate = client("code=", {}, door);
  await pirate.until((m) => m.type === "password");
  for (let i = 0; i < 30; i++) pirate.ws.send(JSON.stringify({ type: "password", password: `attempt ${i}` }));
  await pirate.send("password", { password: "sunshine" });
  expect(pirate.last.error).toEqual(["error.attempts"]);
  // Wrong guesses lock out the device that made them, not the others.
  const other = client("code=", { headers: { "cf-connecting-ip": "203.0.113.2" } }, door);
  await other.until((m) => m.type === "password");
  await other.send("password", { password: "sunshine" });
  expect(other.last.type).toBe("unknown");

  await mac.send("internet", { on: false });
  expect(mac.last.internet.status).toBe("off");
  expect(await fetch(door).then(() => "open", () => "closed")).toBe("closed");
  await mac.until((m) => !m.teams[0].online);
  await mac.send("reset");
  for (const c of [wifi, mac]) c.ws.close();
});

test("a game: cheating, refereeing, reconnection, timer", async () => {
  const host = client("host");
  await host.until((m) => m.phase === "setup");
  const settings = { teams: [{ name: "A", players: 2 }, { name: "<b>B</b>", players: 3 }], styles: ["pop", "rap"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 };
  for (const bad of [{ count: 9 }, { count: 101 }, { styles: [] }, { level: "constructor" }, { from: 1950 }, { from: 2011 }, { to: 2100 }, { clip: 31 }, { answer: 5 }, { styles: ["pop"], from: 1961, to: 1961 }, { teams: Array(7).fill({ name: "x" }) }]) {
    await host.send("create", { ...settings, ...bad });
    expect(host.last.type).toBe("error");
  }
  await host.send("create", settings);
  const [codeA, codeB] = host.last.teams.map((t) => t.code);
  expect(client("code=ZZZZ").until((m) => m.type === "unknown")).resolves.toBeDefined();
  let a = client(`code=${codeA}`);
  const b = client(`code=${codeB.toLowerCase()}`);
  await host.until((m) => m.teams.every((t) => t.online));

  await host.send("next");
  await host.until((m) => m.clip === "ok");
  expect((await (await fetch(`${HTTP}/clip`)).arrayBuffer()).byteLength).toBeGreaterThan(200_000);
  await a.send("draft", { artist: "too early" });
  await host.send("started");
  await a.until((m) => m.phase === "playing" && m.answer.artist === undefined);
  await host.send("reveal"); // too early: nobody has submitted
  expect(host.last.phase).toBe("playing");
  await a.send("reveal"); // a phone does not control the game
  await a.send("draft", { artist: "draft", year: "19a8b4 !" });

  // The phone reloads: it gets back its draft and the elapsed time.
  a.ws.close();
  a = client(`code=${codeA}`);
  const back = await a.until((m) => m.phase === "playing");
  expect(back.answer).toMatchObject({ artist: "draft", year: "1984" }); // a year: digits, nothing else
  expect(back.elapsed).toBeGreaterThan(100);

  await a.send("submit", { artist: "x", title: "y", year: "1900" });
  await a.send("draft", { artist: "changed after submitting" });
  await b.send("submit", {});
  for (const m of [...host.log, ...a.log, ...b.log]) expect(m.track ?? null).toBeNull();
  expect(JSON.stringify([a.log, b.log])).not.toContain(codeA);

  await host.send("reveal");
  expect(host.last.phase).toBe("revealed");
  expect(host.last.track.year >= 1980 && host.last.track.year <= 2010).toBe(true);
  expect(host.last.teams[0].answer.artist).toBe("x");
  await host.send("toggle", { team: 0, field: "artist" });
  expect(host.last.teams.map((t) => t.score)).toEqual([1, 0]);

  // Round 2: the full time, without submitting. The last draft is submitted automatically, then everything is locked.
  await host.send("next");
  await host.until((m) => m.clip === "ok");
  const start = Date.now();
  await host.send("started");
  await b.send("draft", { title: "final draft" });
  await a.until((m) => m.phase === "answering", 11_000);
  expect(Date.now() - start).toBeGreaterThan(9_500);
  await a.until((m) => m.phase === "locked", 12_000);
  expect(Date.now() - start).toBeGreaterThan(19_500);
  expect(host.last.teams.map((t) => t.submitted)).toEqual([false, true]);
  await b.send("draft", { title: "too late" });
  await host.send("reveal");
  expect(host.last.teams[1].answer.title).toBe("final draft");

  // Round 3: revealing without waiting, the draft counts too.
  await host.send("next");
  await host.until((m) => m.clip === "ok");
  await a.send("skip");
  await host.send("started");
  await b.send("draft", { title: "almost" });
  await b.send("skip"); // a phone still does not control the game
  expect(host.last.phase).toBe("playing");
  await host.send("skip");
  await host.until((m) => m.phase === "revealed", 1000);
  expect(host.last.teams[1]).toMatchObject({ submitted: true, answer: { title: "almost" } });

  // Round 4: a phone that is off does not prevent revealing.
  await host.send("next");
  await host.until((m) => m.clip === "ok");
  a.ws.close();
  await host.until((m) => !m.teams[0].online);
  await host.send("started");
  expect(host.last.done).toBe(false);
  await b.send("submit", {});
  expect(host.last.done).toBe(true);
  await host.send("reveal");
  expect(host.last.phase).toBe("revealed");

  const thief = client(`code=${codeB}`);
  await thief.until((m) => m.phase === "revealed");
  expect(b.log.some((m) => m.type === "replaced")).toBe(true);
  await host.send("finish");
  expect(thief.last.phase).toBe("finished");
}, 100_000);

test("individual players: joining by first name, removal, return, next game", async () => {
  const host = client("host");
  await host.until((m) => m.phase);
  await host.send("reset");
  const settings = { solo: true, styles: ["screen"], count: 10, level: "easy", from: 1970, to: 2020, clip: 10, answer: 10 };
  await host.send("create", settings);
  expect(host.last).toMatchObject({ phase: "lobby", solo: true, teams: [] });
  await host.send("next"); // nobody: the game does not start
  expect(host.last.phase).toBe("lobby");

  const [léa, tom, intruder] = [client("code="), client("code="), client("code=")];
  for (const p of [léa, tom, intruder]) await p.until((m) => m.type === "unknown" && m.solo);
  await léa.send("enter", { name: "  Léa " });
  await léa.send("enter", { name: "Léa" }); // double tap
  const { code } = léa.log.find((m) => m.type === "welcome");
  expect(léa.last).toMatchObject({ phase: "lobby", me: 0 });
  await tom.send("enter", { name: "léa" });
  expect(tom.last).toEqual({ type: "refused", error: ["error.taken"] });
  await tom.send("enter", { name: " " });
  expect(tom.last.type).toBe("refused");
  await tom.send("enter", { name: "Tom" });
  await intruder.send("enter", { name: "Intruder" });
  expect(host.last.teams.map((t) => t.name)).toEqual(["Léa", "Tom", "Intruder"]);
  await tom.send("kick", { team: 0 });
  await host.send("kick", { team: 2 });
  expect(intruder.last).toEqual({ type: "unknown", solo: true });
  expect(host.last.teams.length).toBe(2);
  const others = [];
  for (let n = 3; n <= 13; n++) {
    const p = client("code=");
    await p.until((m) => m.solo);
    await p.send("enter", { name: `Player ${n}` });
    expect(p.last.type).toBe(n === 13 ? "refused" : "state");
    others.push(p);
  }
  // Full: a newcomer takes the seat of someone who left without scoring.
  others[0].ws.close();
  await host.until((m) => !m.teams[2].online);
  await others.at(-1).send("enter", { name: "Player 13" });
  expect(others.at(-1).last.me).toBe(2);
  for (const p of others) p.ws.close();

  // Léa loses her page and comes back with her code; Tom has cleared everything and comes back with his first name.
  léa.ws.close();
  tom.ws.close();
  const back = client(`code=${code}`);
  await back.until((m) => m.me === 0);
  const again = client("code=");
  await again.until((m) => m.solo);
  await again.send("enter", { name: "tom" });
  expect(again.last.me).toBe(1);

  // A latecomer arrives during the reveal: their screen has something to show.
  await host.send("next");
  await host.until((m) => m.clip === "ok");
  await host.send("started");
  await host.send("skip");
  await host.until((m) => m.phase === "revealed", 1000);
  await intruder.send("enter", { name: "Player 5" });
  expect(intruder.last.teams[intruder.last.me].marks).toEqual({ artist: false, title: false, year: false });
  // Someone new during the reveal: a point corrected for them is saved with the round.
  const late = client("code=");
  await late.until((m) => m.solo);
  await late.send("enter", { name: "Late" });
  const seat = late.last.me;
  await host.send("toggle", { team: seat, field: "year" });
  const saved = (await (await fetch(`${HTTP}/history`)).json()).at(-1);
  expect([saved.teams[seat].name, saved.teams[seat].score, saved.rounds.at(-1).results[seat].marks.year]).toEqual(["Late", 1, true]);
  late.ws.close();
  await host.until((m) => !m.teams[seat].online);
  // Gone but holding a point: the seat stays theirs.
  const next = client("code=");
  await next.until((m) => m.solo);
  await next.send("enter", { name: "Next" });
  expect(next.last.me).not.toBe(seat);
  expect(host.last.teams[seat].name).toBe("Late");
  next.ws.close();
  await host.until((m) => !m.teams[next.last.me].online);

  await host.send("reset");
  await host.send("create", settings);
  expect(host.last.teams.map((t) => t.name)).toEqual(["Léa", "Tom", "Player 5"]);
  await host.send("create", { ...settings, solo: false, teams: [{ name: "A", players: 1 }] });
  expect(back.last).toEqual({ type: "unknown", solo: false });
}, 30_000);

const TIE = { multiple: true, styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 };

// The first round of a game, revealed at once; `toggle` then gives points by hand before the game is ended.
async function oneRound(host, points = []) {
  await host.send("next");
  await host.until((m) => m.clip === "ok", 45_000);
  await host.send("started");
  await host.send("skip");
  await host.until((m) => m.phase === "revealed", 1000);
  for (const team of points) await host.send("toggle", { team, field: "year" });
  await host.send("finish");
}

// Starts the clip of a tie-break and gives the four titles offered.
async function duelClip(host, phone) {
  await host.until((m) => m.phase === "ready" && m.clip === "ok", 45_000);
  await host.send("started");
  return (await phone.until((m) => m.phase === "playing")).choices.title;
}

test("tie-break between teams, a team of one included: the tied only, the first right title wins at once", async () => {
  const host = client("host");
  await host.until((m) => m.phase);
  // Teams of one player (a player on their own) against bigger ones.
  const teams = [{ name: "Solo", players: 1 }, { name: "Trio", players: 3 }, { name: "Duo", players: 2 }, { name: "One", players: 1 }];
  await host.send("reset");
  await host.send("create", { ...TIE, teams });
  const phones = host.last.teams.map((t) => client(`code=${t.code}`));
  await host.until((m) => m.teams.every((t) => t.online));
  await host.send("tiebreak"); // not before the end of the game
  expect(host.last.phase).toBe("lobby");
  await oneRound(host);
  expect(host.last).toMatchObject({ phase: "finished", count: 10 });
  expect(ranking(host.last.teams).map((t) => t.rank)).toEqual([1, 1, 1, 1]);

  await host.send("tiebreak");
  expect(host.last).toMatchObject({ phase: "ready", duel: 1, count: 10 });
  expect(host.last.teams.map((t) => t.duel)).toEqual([true, true, true, true]);
  // Four options, one try each: exactly one of the four is the right title, and it ends the clip as soon as it is sent.
  const options = await duelClip(host, phones[0]);
  await phones[3].send("submit", {}); // an empty tap does not use up the try
  expect(host.last.teams[3].submitted).toBe(false);
  let sent = 0;
  for (; sent < 4 && host.last.phase !== "revealed"; sent++) await phones[sent].send("submit", { title: options[sent] });
  const winner = sent - 1;
  expect(host.last).toMatchObject({ phase: "revealed", winner });
  expect(host.last.teams.map((t) => t.marks.title)).toEqual([0, 1, 2, 3].map((i) => i === winner));
  expect(host.last.teams.map((t) => t.score)).toEqual([0, 0, 0, 0]); // a tie-break gives no point
  // Refereeing: the point is refused, so nobody has found it, and another clip is played.
  await host.send("toggle", { team: winner, field: "artist" }); // only the title counts
  await host.send("toggle", { team: winner, field: "title" });
  expect(host.last.winner).toBeUndefined();
  await host.send("next");
  expect(host.last).toMatchObject({ phase: "ready", duel: 2 });

  // One try: neither a second answer nor an edit. A draft that was never sent does not count.
  const again = await duelClip(host, phones[0]);
  await phones[1].send("draft", { title: again[0] });
  await host.send("skip");
  await host.until((m) => m.phase === "revealed", 1000);
  expect(host.last.teams[1]).toMatchObject({ submitted: false, marks: { title: false } });
  expect(host.last.teams[1].answer.title ?? "").toBe("");
  await host.send("toggle", { team: 1, field: "title" }); // refereeing: given by the host
  await host.send("next");
  expect(host.last.phase).toBe("finished");
  expect(ranking(host.last.teams).map((t) => [t.name, t.rank, t.score])).toEqual([["Trio", 1, 0], ["Solo", 2, 0], ["Duo", 2, 0], ["One", 2, 0]]);
  await host.send("tiebreak"); // decided: no other one
  expect(host.last.phase).toBe("finished");

  const saved = (await (await fetch(`${HTTP}/history`)).json()).at(-1);
  expect(saved).toMatchObject({ count: 10, finished: true });
  expect(saved.teams.map((t) => Boolean(t.won))).toEqual([false, true, false, false]);
  expect(saved.rounds.map((r) => r.duel)).toEqual([undefined, [0, 1, 2, 3], [0, 1, 2, 3]]);
  for (const c of [host, ...phones]) c.ws.close();
}, 150_000);

test("tie-break between individual players: the others watch, an absent one holds up nobody", async () => {
  const host = client("host");
  await host.until((m) => m.phase);
  await host.send("reset");
  await host.send("create", { ...TIE, solo: true });
  const phones = [];
  for (const name of ["Ana", "Bob", "Cleo"]) {
    const phone = client("code=");
    await phone.until((m) => m.solo);
    await phone.send("enter", { name });
    phones.push(phone);
  }
  await oneRound(host, [0, 1]); // Ana and Bob are tied for first place, Cleo is behind
  expect(ranking(host.last.teams).map((t) => [t.name, t.rank])).toEqual([["Ana", 1], ["Bob", 1], ["Cleo", 3]]);

  await host.send("tiebreak");
  expect(host.last.teams.map((t) => t.duel)).toEqual([true, true, false]);
  await phones[2].until((m) => m.duel === 1);
  expect(phones[2].last.teams[2].duel).toBe(false);
  const stranger = client("code=");
  await stranger.until((m) => m.solo);
  await stranger.send("enter", { name: "Dan" });
  expect(stranger.last).toEqual({ type: "refused", error: ["error.wait"] });

  phones[1].ws.close(); // Bob leaves
  await host.until((m) => !m.teams[1].online);
  const options = await duelClip(host, phones[0]);
  await phones[2].send("submit", { title: options[0] }); // not in the tie-break
  expect(host.last.teams[2].submitted).toBe(false);
  await phones[0].send("submit", { title: options[0] });
  // Right: over at once. Wrong: Bob being away, everyone has answered and the host can reveal.
  if (host.last.phase !== "revealed") {
    expect(host.last.done).toBe(true);
    await phones[0].send("edit");
    await phones[0].send("submit", { title: options[1] });
    await host.send("reveal");
  }
  expect(host.last.phase).toBe("revealed");
  expect(host.last.teams[0].answer.title).toBe(options[0]); // the first answer stands
  await host.send("finish"); // "End the game" keeps whatever the clip decided
  const first = ranking(host.last.teams).filter((t) => t.rank === 1).map((t) => t.name);
  expect(first).toEqual(host.log.findLast((m) => m.phase === "revealed").winner === 0 ? ["Ana"] : ["Ana", "Bob"]);
  for (const c of [host, stranger, phones[0], phones[2]]) c.ws.close();
}, 150_000);

test("image round: served during the round only, without giving anything away", async () => {
  const host = client("host");
  await host.until((m) => m.phase);
  await host.send("reset");
  await host.send("create", { teams: [{ name: "A", players: 1 }], styles: ["screen"], count: 10, level: "easy", from: 1970, to: 2026, clip: 10, answer: 10 });
  const phone = client(`code=${host.last.teams[0].code}`);
  await phone.until((m) => m.phase === "lobby");
  const seen = [];
  for (let n = 1; n <= 4; n++) {
    await host.send("next");
    await host.until((m) => m.round === n && m.clip === "ok");
    seen.push(phone.last.image);
    const still = () => fetch(`${HTTP}/image?n=${n}`, { headers: { host: "mbp.local" } });
    expect((await still()).status).toBe(404);
    await host.send("started");
    await phone.until((m) => m.phase === "playing");
    expect(phone.last.track).toBeNull();
    const response = await still();
    expect(response.status).toBe(phone.last.image ? 200 : 404);
    if (phone.last.image) {
      expect([...response.headers].flat().join()).not.toMatch(/filename|images\//);
      expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(5_000);
      expect((await fetch(`${HTTP}/image?n=${n + 1}`)).status).toBe(404);
    }
    await phone.send("submit", {});
    await host.send("reveal");
    expect(phone.last.track.title).toBeTruthy();
  }
  expect(seen.filter(Boolean).length).toBeGreaterThanOrEqual(1);
}, 90_000);

test("multiple choice and video: nothing leaks, only one option accepted, the game is saved to the history", async () => {
  const videoList = await Bun.file(new URL("data/videos.json", ROOT)).json(), [video] = videoList;
  const host = client("host&lang=en");
  await host.until((m) => m.phase);
  await host.send("reset");
  await host.send("create", { multiple: true, teams: [{ name: "<b>A</b>", players: 1 }], styles: ["screen"], count: 10, level: "easy", from: video.year, to: video.year, clip: 10, answer: 10 });
  const phone = client(`code=${host.last.teams[0].code}&lang=en`);
  await phone.until((m) => m.phase === "lobby");
  let videos = 0, score = 0;
  for (let n = 1; n <= 3; n++) {
    await host.send("next");
    await host.until((m) => m.round === n && m.clip === "ok", 45_000);
    expect(JSON.stringify([phone.last, host.last])).not.toContain('"choices"'); // not before the clip starts
    if (host.last.video) {
      videos++;
      expect((await fetch(`${HTTP}/clip`, { headers: { host: "mbp.local" } })).status).toBe(404); // main screen only
      const clip = await fetch(`${HTTP}/clip`);
      const bytes = Buffer.from(await clip.arrayBuffer());
      expect([clip.headers.get("content-type"), bytes.subarray(4, 8).toString()]).toEqual(["video/mp4", "ftyp"]);
      expect(bytes.length).toBeGreaterThan(100_000);
    }
    await host.send("started");
    const { choices, labels } = await phone.until((m) => m.phase === "playing");
    expect(Object.values(choices).map((list) => new Set(list).size)).toEqual([4, 4, 4]);
    await phone.send("submit", { artist: "not in the list", title: choices.title[0], year: choices.year[1] });
    await host.send("reveal");
    const { track, teams: [team] } = host.last;
    expect(team.marks.title).toBe(track.title === labels[choices.title[0]]);
    expect(team.marks.year).toBe(String(track.year) === choices.year[1]);
    score = team.score;
  }
  if (Bun.which("ffmpeg")) expect(videos).toBeGreaterThanOrEqual(1); // without this program, the game does without videos
  await host.send("finish");
  expect((await fetch(`${HTTP}/history`, { headers: { host: "mbp.local" } })).status).toBe(403);
  const game = (await (await fetch(`${HTTP}/history`)).json()).at(-1);
  expect(game).toMatchObject({ multiple: true, finished: true, level: "easy", count: 10, teams: [{ name: "<b>A</b>", score }] });
  expect(game.rounds.length).toBe(3);
  expect(game.rounds[0].results[0].answer).toMatchObject({ artist: "", title: expect.any(String) });
  const saved = (await Bun.file(join(fake, "history.json")).json()).at(-1);
  const [names, stills, music] = await Promise.all(["data/titles.json", "data/images.json", "data/films.json"].map((name) => Bun.file(new URL(name, ROOT)).json()));
  for (const [i, { id, title }] of saved.rounds.entries()) { // the file keeps the catalogue titles, the page shows them as during the game
    const { q } = [...videoList, ...stills, ...music].find((track) => track.id === id);
    expect(game.rounds[i].title).toBe(names[q]?.en ?? title);
  }
}, 150_000);

test("languages: each device has its own, a title shows in English or in the film's original language", async () => {
  const read = async (headers) => (await fetch(`${HTTP}/play`, { headers })).text();
  expect(await read({ "accept-language": "ar-EG,ar;q=0.9" })).toMatch(/<html lang="ar" dir="rtl"/);
  expect(await read({ "accept-language": "ar", cookie: "lang=zh-Hant" })).toMatch(/<html lang="zh-Hant" dir="ltr"/); // the choice made in the page wins
  expect(await read({ "accept-language": "xx", cookie: "lang=constructor" })).toMatch(/<html lang="en" dir="ltr"/);
  for (const lang of Object.keys(LANGUAGES)) for (const path of ["/", "/play"]) expect([lang, path, (await (await fetch(HTTP + path, { headers: { cookie: `lang=${lang}` } })).text()).match(/\{\{.*?\}\}|%[A-Z]+%/)]).toEqual([lang, path, null]);

  const titles = await Bun.file(new URL("data/titles.json", ROOT)).json();
  const french = client("host&lang=fr"), chinese = client("host=2&lang=zh-Hans");
  await french.until((m) => m.phase);
  await french.send("reset");
  for (const multiple of [false, true]) {
    await french.send("create", { multiple, teams: [{ name: "A" }], styles: ["screen"], count: 10, level: "easy", from: 1990, to: 2010, clip: 10, answer: 10 });
    const phone = client(`code=${french.last.teams[0].code}&lang=ru`);
    await phone.until((m) => m.phase === "lobby");
    await french.send("next");
    await french.until((m) => m.round === 1 && m.clip === "ok", 45_000);
    await french.send("started");
    const { choices, labels } = await phone.until((m) => m.phase === "playing");
    if (multiple) expect(Object.keys(labels).sort()).toEqual(choices.title.toSorted()); // the values sent stay those of the catalogue
    await phone.send("submit", multiple ? { title: choices.title[0] } : { title: "draft", year: "١٩٩٩" });
    await french.send("reveal");
    await chinese.until((m) => m.track);
    const { title } = chinese.last.track, found = Object.values(titles).filter((t) => (t["zh-Hans"] ?? t.en) === title);
    if (found.length === 1) expect([phone.last.track.title, french.last.track.title]).toEqual([found[0].ru ?? found[0].en, found[0].fr ?? found[0].en]);
    if (!multiple) expect(phone.last.answer.year).toBe("1999");
    phone.ws.close();
    await french.send("reset");
  }
  for (const c of [french, chinese]) c.ws.close();
}, 90_000);

test("Deezer down: a message, then the game goes on with images and videos", async () => {
  // Fake `fetch` loaded before the server; a file says which outage to play.
  const mode = join(fake, "outage");
  await Bun.write(join(fake, "outage.js"), `import { readFileSync } from "node:fs";
const real = globalThis.fetch;
globalThis.fetch = Object.assign((input, init) => {
  const url = String(input?.url ?? input), mode = readFileSync(${JSON.stringify(mode)}, "utf8");
  if (mode === "tmdb") return url.includes("image.tmdb.org") ? Promise.resolve(new Response("", { status: 404 })) : real(input, init);
  if (!url.includes("api.deezer.com")) return real(input, init);
  if (mode === "offline") return Promise.reject(new TypeError("no route"));
  if (mode === "gone") return Promise.resolve(new Response("Gone", { status: 410 }));
  return Promise.resolve(Response.json(mode === "error" ? { error: { code: 200, message: "closed" } } : {}));
}, real);
`);
  await Bun.write(mode, "gone");
  const base = "http://127.0.0.1:4398";
  const cut = Bun.spawn(["bun", "--preload", join(fake, "outage.js"), "src/server.js"], { cwd: join(import.meta.dir, ".."), env: { ...process.env, HOST: "127.0.0.1", PORT: "4398", HISTORY: join(fake, "outage.json") }, stdout: "ignore", stderr: "ignore" });
  try {
    for (let i = 0; i < 50; i++) if (await fetch(base).then(() => true, () => false)) break;
      else await Bun.sleep(100);
    const host = client("host=mac", undefined, base);
    await host.until((m) => m.phase);
    const create = (styles) => host.send("create", { teams: [{ name: "A", players: 1 }], styles, count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
    const settled = () => host.until((m) => m.clip === "ok" || m.clip === "error", 45_000);
    const play = async () => {
      await host.send("started");
      await host.send("skip");
      await host.until((m) => m.phase === "revealed");
    };

    // Songs only: nothing to offer instead, back to the settings with the explanation.
    for (const [outage, failed] of [["gone", "refused"], ["error", "refused"], ["empty", "refused"], ["offline", "unreachable"]]) {
      await Bun.write(mode, outage);
      await create(["pop"]);
      await host.send("next");
      expect([outage, (await settled()).failed]).toEqual([outage, failed]);
      await host.send("drop");
      expect([outage, host.log.at(-2).phase, host.last.error]).toEqual([outage, "setup", ["error.noDeezer"]]);
    }

    // Films and series: the game keeps its 10 rounds, with images and videos.
    await Bun.write(mode, "gone");
    await create(["screen"]);
    for (let dropped = 0, after = 0; after < 3; ) {
      await host.send("next");
      let state = await settled();
      if (state.clip === "error") {
        expect(++dropped).toBe(1); // only once: no later round asks Deezer for anything
        await host.send("drop");
        state = await host.until((m) => m.clip === "ok", 45_000);
      }
      if (dropped) {
        expect([Boolean(state.image || state.video), state.count]).toEqual([true, 10]);
        after++;
      }
      await play();
    }
    await host.send("reset");

    // An outage somewhere other than Deezer: only this round is skipped.
    await Bun.write(mode, "tmdb");
    await create(["screen"]);
    for (;;) {
      await host.send("next");
      const state = await settled();
      if (state.clip !== "error") {
        await play();
        continue;
      }
      expect([state.failed, state.count]).toEqual(["other", 10]);
      await host.send("drop");
      expect((await host.until((m) => m.clip === "ok" || m.clip === "error", 45_000)).count).toBe(9);
      break;
    }

    // A clip of a songs-only tie-break that fails: the tie stays, and can be played once Deezer is back.
    await host.send("reset");
    await Bun.write(mode, "tmdb"); // Deezer answers
    await host.send("create", { teams: [{ name: "A", players: 1 }, { name: "B", players: 1 }], styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
    await oneRound(host);
    await Bun.write(mode, "gone");
    await host.send("tiebreak");
    expect(await settled()).toMatchObject({ clip: "error", duel: 1 });
    await host.send("drop");
    expect(host.last.phase).toBe("finished");
    await Bun.write(mode, "tmdb");
    await host.send("tiebreak");
    expect(await settled()).toMatchObject({ phase: "ready", clip: "ok", duel: 1 });
    host.ws.close();
  } finally {
    cut.kill();
    await cut.exited;
  }
}, 150_000);

// A server of its own: what it locks out and the files it finds do not disturb the other tests.
test("an unreadable history is set aside, and team codes cannot be guessed", async () => {
  const dir = mkdtempSync(join(fake, "alone-"));
  await Bun.write(join(dir, "history.json"), "{}");
  const base = "http://127.0.0.1:4398";
  const alone = Bun.spawn(["bun", "src/server.js"], { cwd: join(import.meta.dir, ".."), env: { ...process.env, HOST: "127.0.0.1", PORT: "4398", HISTORY: join(dir, "history.json") }, stdout: "ignore" });
  try {
    for (let i = 0; i < 50; i++) if (await fetch(base).then(() => true, () => false)) break;
      else await Bun.sleep(100);
    expect(await readdir(dir)).toEqual([expect.stringMatching(/^history\.json\.unreadable-\d+$/)]);
    const host = client("host", {}, base);
    await host.until((m) => m.phase);
    await host.send("create", { teams: [{ name: "A", players: 1 }], styles: ["pop"], count: 10, level: "easy", from: 1980, to: 2010, clip: 10, answer: 10 });
    const { code } = host.last.teams[0];
    for (let i = 0; i < 30; i++) await client("code=ZZZZ", {}, base).until((m) => m.type === "unknown");
    const thief = client(`code=${code}`, {}, base); // even the right code is no longer looked up
    await thief.until((m) => m.type || m.phase);
    expect(thief.last.type).toBe("unknown");
    host.ws.close();
  } finally {
    alone.kill();
    await alone.exited;
  }
});

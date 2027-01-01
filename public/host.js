import { $, clearSky, clock, connect, esc, evenVolume, fieldNames, fireworks, lang, note, pixels, points, put, ranking, rich, sort, spectrum, t, TEAM_COLORS } from "/common.js";
import { qr as drawQr, wifiText } from "/qr.js";

const audio = $("#audio");
const video = $("#video");
const player = () => (state.video ? video : audio); // what gets played this round
const tick = clock($("#bar"), $("#digits"));
const qr = (text, label) => drawQr(text, label) ?? `<p class="error">${t("error.qrTooLong")}</p>`;
const NAMES = [1, 2, 3, 4, 5, 6].map((n) => t(`team.${n}`));
let state, fresh, loaded, loading, samples, drawing;
let trouble; // sound failure, shown until the clip starts

put($("#logo"), pixels("TUBES & BOBINES"));

// Each main screen has a name, kept when the page reloads: that way the server knows which one plays the music.
const screen = (sessionStorage.screen ??= Math.random().toString(36).slice(2));
const link = connect(() => `host=${screen}`, receive, (online) => {
  fresh = online;
  $("#offline").hidden = online;
});

// ---------- Settings ----------

let teams = [0, 1].map((i) => ({ name: NAMES[i], players: 2 }));

function drawTeams() {
  $("#teams").innerHTML = teams
    .map((team, i) => `<li style="--team:${TEAM_COLORS[i]}"><span class="chip"></span>
      <input value="${esc(team.name)}" maxlength="24" dir="auto" aria-label="${esc(t("setup.teamName", { n: i + 1 }))}" data-i="${i}" data-f="name" autocomplete="off">
      <input type="number" min="1" max="20" value="${team.players}" aria-label="${esc(t("setup.teamPlayers", { n: i + 1 }))}" data-i="${i}" data-f="players">
      <button type="button" data-remove="${i}" aria-label="${esc(t("setup.teamRemove", { n: i + 1 }))}" ${teams.length === 1 ? "disabled" : ""}>×</button></li>`)
    .join("");
  $("#add").hidden = teams.length === 6;
}
$("#teams").addEventListener("input", ({ target }) => (teams[target.dataset.i][target.dataset.f] = target.value));
$("#teams").addEventListener("click", ({ target }) => {
  if (!target.dataset.remove) return;
  teams.splice(target.dataset.remove, 1);
  drawTeams();
});
$("#add").addEventListener("click", () => {
  teams.push({ name: NAMES.find((name) => !teams.some((team) => team.name === name)) ?? "", players: 2 });
  drawTeams();
  $("#teams li:last-child input").select();
});
drawTeams();

const mode = () => $("#setup").elements.mode.value;
$("#mode").addEventListener("change", () => {
  for (const block of document.querySelectorAll("[data-mode]")) block.hidden = block.dataset.mode !== mode();
});

function drawCount() {
  const n = $("#count").valueAsNumber;
  const [clip, answer] = [$("#clip").valueAsNumber, $("#answer-time").valueAsNumber];
  put($("#count-digits"), pixels(n));
  $("#rounds").textContent = t("setup.rounds", { n });
  $("#clip-digits").textContent = t("setup.seconds", { n: clip });
  $("#answer-digits").textContent = t("setup.seconds", { n: answer });
  const minutes = Math.round((n * (clip + answer + 24)) / 60); // about 24 s to discover the answer
  $("#length").textContent = minutes < 60 ? t("setup.minutes", { n: minutes }) : t("setup.hours", { h: Math.floor(minutes / 60), m: minutes % 60 });
}
for (const id of ["#count", "#clip", "#answer-time"]) $(id).addEventListener("input", drawCount);
drawCount();

// ---------- Period: a two-handle slider, and the number of tracks left ----------

const [from, to] = [$("#from"), $("#to")];
let stock;
function drawPeriod() {
  $("#period").textContent = from.value === to.value ? from.value : `${from.value} – ${to.value}`;
  const share = (input) => (input.value - input.min) / (input.max - input.min);
  from.parentElement.style.cssText = `--from:${share(from)};--to:${share(to)}`;
  from.style.zIndex = share(from) > 0.5 ? 1 : 0; // handles stacked at the end: the one that can still move stays grabbable
  let n = 0;
  for (const { value } of document.querySelectorAll("#styles :checked")) for (const year in stock[value]) if (year >= from.valueAsNumber && year <= to.valueAsNumber) n += stock[value][year];
  $("#stock").textContent = t("setup.stock", { n });
  $("#stock").classList.toggle("error", n < $("#count").valueAsNumber);
}
from.addEventListener("input", () => (from.value = Math.min(from.value, to.value)));
to.addEventListener("input", () => (to.value = Math.max(from.value, to.value)));
$("#setup").addEventListener("input", () => stock && drawPeriod());

const FIRST_CHOICE = ["pop", "rock", "french", "rap", "soul", "funk", "disco", "electro", "house", "dance"];
function drawSetup({ styles, levels, years, stock: counts }) {
  put($("#styles"), styles.map((id) => `<label class="cassette ${id}"><input type="checkbox" name="style" value="${id}" ${FIRST_CHOICE.includes(id) ? "checked" : ""}><span>${esc(t(`genre.${id}`))}</span><i></i><i></i></label>`).join(""));
  put($("#levels"), levels.map((id, i) => `<label><input type="radio" name="level" value="${id}" ${i === 1 ? "checked" : ""}><b>${"<i></i>".repeat(i + 1)}</b><span>${esc(t(`level.${id}`))}</span></label>`).join(""));
  if (!stock) {
    for (const input of [from, to]) [input.min, input.max] = years;
    [from.value, to.value] = years;
  }
  stock = counts;
  drawPeriod();
}

$("#presets").addEventListener("click", ({ target: { dataset } }) => {
  if (!dataset.preset) return;
  for (const box of document.querySelectorAll("#styles input")) box.checked = { all: true, none: false, screen: box.value === "screen", songs: box.value !== "screen" }[dataset.preset];
  drawPeriod();
});

$("#setup").addEventListener("submit", (event) => {
  event.preventDefault();
  $("#error").textContent = "";
  const form = new FormData(event.target);
  link.send("create", { solo: mode() === "solo", teams, from: from.valueAsNumber, to: to.valueAsNumber, clip: $("#clip").valueAsNumber, answer: $("#answer-time").valueAsNumber, styles: form.getAll("style"), level: form.get("level"), multiple: Boolean(form.get("multiple")), count: $("#count").valueAsNumber });
});

// ---------- Game ----------

document.addEventListener("click", ({ target }) => {
  const action = target.closest("[data-send]")?.dataset.send;
  if (action) link.send(action);
  const kick = target.closest("[data-kick]");
  if (kick) link.send("kick", { team: Number(kick.dataset.kick) });
  const mark = target.closest("[data-mark]");
  if (mark) link.send("toggle", { team: Number(mark.dataset.team), field: mark.dataset.mark });
});
$("#quit").addEventListener("click", () => {
  if (confirm(t("game.endConfirm"))) {
    link.send("finish");
  }
});
$("#main").addEventListener("click", main);
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat || $(".game").closest("section").hidden || event.target.closest("button")) return;
  event.preventDefault();
  if (!$("#main").disabled) main();
});

async function main() {
  if (state.phase === "ready" && state.clip === "error") link.send("retry");
  else if (state.phase === "ready" && state.image) link.send("started"); // nothing to hear: the image goes to the phones
  else if (state.phase === "ready" && !state.sound) link.send("play"); // the music comes out of another screen
  else if (state.phase === "ready") playClip();
  else link.send(state.phase === "revealed" ? "next" : "reveal");
}

async function playClip() {
  try {
    await loading;
    await player().play();
  } catch {
    if (state.phase !== "ready") return;
    loading = loadClip();
    $("#tape-label").textContent = trouble = t("game.soundFailed");
    link.send("blocked");
  }
}
// Safari only allows music after a click on the page: the very first one is enough, wherever it is.
document.addEventListener("click", () => (audio.load(), video.load()), { once: true, capture: true });

audio.addEventListener("playing", equalize);
// The timer starts when the music really moves, not on click.
for (const media of [audio, video])
  media.addEventListener("timeupdate", () => {
    if (state.phase === "ready" && media === player() && !media.paused && media.currentTime > 0) link.send("started");
  });
function silence() {
  audio.pause();
  video.pause();
}

// Sound comes out of the player alone: wired to an AudioContext, Safari could mute it while the timer ran.
const RATE = 44100;
let whole; // the whole clip, for the reveal; during the round, it fades out gently at the chosen duration
async function loadClip() {
  let blob = await (await fetch(`/clip?n=${state.round}`)).blob();
  samples = whole = null;
  if (state.video) return setSource(blob, video); // fade and volume are already set by the server
  try {
    const decoded = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(await blob.arrayBuffer());
    const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
    const wav = (seconds) => new Blob([evenVolume(channels, RATE, seconds)], { type: "audio/wav" });
    blob = wav(state.times[0]);
    whole = wav();
    samples = channels[0];
  } catch {} // decoding impossible: the original clip stays playable, without a spectrum
  setSource(blob);
}
function setSource(blob, media = audio) {
  URL.revokeObjectURL(media.src);
  media.src = URL.createObjectURL(blob);
}

const eq = $("#eq").getContext("2d");
eq.fillStyle = "#1b1b3a";
function equalize() {
  let bars = Array(20).fill(0);
  cancelAnimationFrame(drawing);
  (function frame() {
    eq.clearRect(0, 0, 320, 80);
    if (audio.paused || !samples) return;
    bars = spectrum(samples, Math.floor(audio.currentTime * RATE), bars);
    bars.forEach((v, x) => {
      for (let y = 0; y < Math.max(1, Math.round(v * 8)); y++) eq.fillRect(x * 16, 72 - y * 10, 13, 8);
    });
    drawing = requestAnimationFrame(frame);
  })();
}

function receive(message) {
  if (message.type === "play") return playClip();
  if (message.type === "blocked") return ($("#tape-label").textContent = trouble = t("game.soundBlocked"));
  if (message.type === "error") return ($("#error").textContent = t(...message.error));
  const before = state?.phase;
  state = { sound: true, screens: 1, internet: { status: "off" }, ...message }; // default values: page reloaded while the server predates these options
  const { phase } = state;
  if (state.setup) drawSetup(state.setup);
  document.body.dataset.phase = phase;
  if (phase !== before) clearSky($("#sky"));
  if (phase !== "ready") trouble = null;
  const view = ["setup", "lobby", "finished"].includes(phase) ? phase : "game";
  for (const s of document.querySelectorAll("body > section")) s.hidden = s.dataset.on !== view;
  if (phase !== before && ["setup", "lobby", "ready", "finished"].includes(phase)) silence();
  if (!state.sound) silence();
  drawAccess();
  if (phase === "lobby") {
    loaded = null;
    drawLobby();
  }
  if (view === "game") drawGame(before);
  if (phase === "finished") drawFinal(before);
  fresh = false;
}

// ---------- Connections: 4G/5G, Wi-Fi, iPad ----------

const local = () => state.join.ip ?? state.join.name; // the numeric address works everywhere, some Androids cannot find .local names
const via = () => (state.internet.status === "on" ? $("#via :checked").value : "wifi");
let internet; // last known state of Internet access

function drawAccess() {
  const { status, url, error, password } = state.internet;
  if (status === "on" && internet === "starting") $('#via [value="4g"]').checked = true; // it has just been opened: might as well show its QR codes
  internet = status;
  if (["starting", "on"].includes(status) && document.activeElement !== $("#password")) $("#password").value = password; // chosen from another main screen
  $("#internet").checked = status === "on" || status === "starting";
  $("#internet-text").textContent = status === "error" ? t(...error) : t(`settings.${status}`);
  $("#internet-text").classList.toggle("error", status === "error");
  $("#via").hidden = status !== "on";
  for (const p of document.querySelectorAll(".sound")) {
    p.hidden = state.screens < 2;
    p.firstElementChild.textContent = t(state.sound ? "sound.this" : "sound.other");
    p.lastElementChild.hidden = state.sound || ["playing", "answering"].includes(state.phase);
  }
  if (!state.key) return;
  const codes = [[t("settings.remoteWifi"), local()], ...(status === "on" ? [[t("settings.remoteMobile"), url]] : [])];
  put($("#remote-qr"), codes.map(([name, site]) => `<figure>${qr(`${site}/?m=${state.key}`, t("settings.remoteQr", { name }))}<figcaption>${esc(name)}</figcaption></figure>`).join(""));
}
$("#via").addEventListener("change", () => drawLobby());
$("#password").value = localStorage.password ?? "";
function sendAccess() {
  localStorage.password = $("#password").value.trim();
  link.send("internet", { on: $("#internet").checked, password: localStorage.password });
}
for (const id of ["#internet", "#password"]) $(id).addEventListener("change", sendAccess);
$("#gear").addEventListener("click", () => $("#settings").showModal());
for (const button of document.querySelectorAll("#about button")) button.addEventListener("click", () => $(`#${button.dataset.open}`).showModal());
$("#settings").addEventListener("close", () => ($("#remote").open = false));
for (const button of document.querySelectorAll("[data-sound]")) button.addEventListener("click", () => (audio.load(), video.load(), link.send("sound")));

const wifi = [$("#ssid"), $("#wifi-key")];
[wifi[0].value, wifi[1].value] = JSON.parse(localStorage.wifi ?? '["",""]');
function drawWifi() {
  const [name, password] = wifi.map((input) => input.value);
  localStorage.wifi = JSON.stringify([name, password]);
  put($("#wifi-qr"), name && qr(wifiText(name, password), t("settings.wifiQr")));
}
for (const input of wifi) input.addEventListener("input", drawWifi);
drawWifi();

function drawLobby() {
  const mobile = via() === "4g";
  const site = mobile ? state.internet.url : local();
  $("#how-net").textContent = t(mobile ? "lobby.mobile" : "lobby.wifi");
  $("#how-password").hidden = !mobile || !state.internet.password;
  put($("#how-password"), rich("lobby.password", { password: state.internet.password }));
  $("#ip").textContent = !mobile && state.join.ip ? t("lobby.ip", { url: state.join.ip }) : "";
  const { solo } = state;
  $("#how-title").textContent = t(solo ? "lobby.solo" : "lobby.team");
  $("#how-scan").textContent = t(solo ? "lobby.scanSolo" : "lobby.scanTeam");
  put($("#how-type"), rich(solo ? "lobby.typeSolo" : "lobby.typeTeam", { url: mobile ? site.replace("https://", "") : state.join.name }));
  $("#start").disabled = !state.teams.length;
  $("#codes").classList.toggle("solo", solo);
  if (solo)
    return put($("#codes"), `<li class="all">${qr(site, t("lobby.qrGame"))}</li><li class="players"><h3>${esc(state.teams.length ? t("lobby.players", { n: state.teams.length }) : t("lobby.nobody"))}</h3><ol>${state.teams.map((team, i) => `<li style="--team:${TEAM_COLORS[i]}" class="${team.online ? "on" : ""}"><span class="chip"></span><b dir="auto">${esc(team.name)}</b>${team.online ? "" : `<small>${esc(t("offline.player"))}</small>`}<button type="button" data-kick="${i}" aria-label="${esc(t("lobby.remove", { name: team.name }))}">×</button></li>`).join("")}</ol></li>`);
  put($("#codes"), state.teams.map((team, i) => `<li style="--team:${TEAM_COLORS[i]}" class="${team.online ? "on" : ""}"><b dir="auto">${esc(team.name)}</b><small>${esc(t("lobby.players", { n: team.players }))}</small>${qr(`${site}/?code=${team.code}`, t("lobby.qrTeam", { n: i + 1 }))}${pixels(team.code)}<em>${esc(t(team.online ? "lobby.connected" : "lobby.waiting"))}</em></li>`).join(""));
}

function drawGame(before) {
  const { phase, round, count, clip, track } = state;
  tick(state, fresh);
  $("#bar b").textContent = t(`phase.${sort(state)}`);
  if (phase !== "playing" && phase !== "answering") put($("#digits"), pixels(phase === "ready" ? state.times[0] : "00"));
  $("#lcd-label").textContent = state.duel ? t("game.tiebreak") : t("game.round", { n: count });
  put($("#lcd-round"), pixels(String(state.duel || round).padStart(2, "0")));
  $("#tape-label").textContent = phase === "revealed" ? "" : trouble || t({ ready: state.duel ? "game.tiebreakRule" : "game.ready", playing: state.image ? "game.lookPhones" : state.video ? "game.videoElsewhere" : "game.listen", answering: "game.answering", locked: "game.locked" }[phase]);

  if (phase === "ready" && clip === "ok" && !state.image && state.sound && loaded !== round) {
    loaded = round;
    loading = loadClip();
  }
  if (phase === "answering" && before === "playing") silence();
  video.hidden = !state.video || !state.sound || !["playing", "revealed"].includes(phase);
  if (phase === "revealed" && before !== "revealed" && !fresh) {
    fireworks($("#sky"), { bursts: 12, sparks: 30, size: 9 });
    if (!state.image && state.sound) {
      if (whole && !state.video) setSource(whole);
      else player().currentTime = 0;
      player().play().catch(() => {}); // page reloaded in the meantime: no sound to replay
    }
  }

  const running = phase === "playing" || phase === "answering";
  const playing = state.teams.filter((team) => !state.duel || team.duel);
  const answered = playing.filter((team) => team.submitted).length;
  const [label, off] =
    phase === "ready" ? { ok: [t({ image: "game.showImage", video: "game.playVideo", clip: "game.playClip" }[sort(state)]), false], error: [t("game.retry"), false] }[clip] ?? [t("game.loading"), true]
    : phase === "revealed" ? [t((state.duel ? state.winner !== undefined : round === count) ? "game.podium" : "game.next"), false]
    : running && !state.done ? [t("game.answered", { n: answered, total: playing.filter((team) => team.online || team.submitted).length }), true]
    : [t("game.reveal"), false];
  put($("#main"), `<span>${esc(label)}</span>`);
  $("#main").disabled = off;
  $("#main").classList.toggle("call", running && state.done); // everyone has answered: the button calls for a click
  $("#skip").hidden = !running || state.done;
  // A track that will not load never stops the game: retry, or skip.
  const stuck = phase === "ready" && clip === "error";
  const deezer = stuck && state.failed !== "other";
  if (stuck) $("#tape-label").textContent = t(deezer ? "game.deezer" : "game.missing");
  $("#fail").textContent = deezer ? t(state.failed === "refused" ? "game.deezerRefused" : "game.deezerUnreachable") : "";
  $("#drop").hidden = !stuck;
  if (stuck) $("#drop span").textContent = t(deezer ? "game.withoutDeezer" : "game.drop");

  $("#answer").hidden = !track;
  if (track)
    put($("#answer"), `${track.cover ? `<img src="${esc(track.cover)}" alt=""${state.image ? ' class="still"' : ""}>` : ""}<div><h2 dir="auto">${esc(track.title)}</h2><p dir="auto">${esc(track.artist)}</p>${note(track) && `<p class="note">${esc(note(track))}</p>`}${pixels(track.year)}<small>${esc(t(`genre.${track.style}`))}</small></div>`);

  put($("#scores"), state.teams.map((team, i) => {
    if (state.duel && !team.duel) return ""; // a tie-break only shows the tied
    const status = state.winner === i ? t("final.winner", { name: team.name }) : !team.online && !team.submitted ? t("offline.player") : team.submitted ? t("game.submitted") : running ? t("game.thinking") : "";
    const marks = team.marks && Object.entries(fieldNames(state)).filter(([f]) => f in team.marks).map(([f, field]) => `<button type="button" data-team="${i}" data-mark="${f}" aria-pressed="${team.marks[f]}" title="${esc(t("game.correct", { field }))}"><b><bdi dir="ltr">${state.duel ? (team.marks[f] ? "✓" : "✗") : team.marks[f] ? "+1" : "0"}</bdi></b><bdi>${esc(team.answer[f]?.trim() || t("game.noAnswer"))}</bdi></button>`).join("");
    return `<li style="--team:${TEAM_COLORS[i]}" class="${team.submitted ? "done" : ""}"><div><strong dir="auto">${esc(team.name)}</strong><small>${esc(status)}</small></div>${pixels(team.score)}${marks ? `<div class="marks">${marks}</div>` : ""}</li>`;
  }).join(""));
}

function drawFinal(before) {
  const teams = ranking(state.teams);
  const first = teams.filter((team) => team.rank === 1);
  const top = Math.max(1, first[0].score);
  $("#winner").textContent = first.length > 1 ? t("final.tie") : t("final.winner", { name: first[0].name });
  $("#tiebreak").hidden = first.length < 2;
  put($("#podium"), teams.map(({ i, name, rank, score }) => `<li style="--team:${TEAM_COLORS[i]};--h:${0.25 + (0.75 * Math.max(0, score)) / top}"><p><strong dir="auto">${esc(name)}</strong><small>${esc(points(score))}</small></p><div>${pixels(rank)}</div></li>`).join(""));
  if (before !== "finished") fireworks($("#sky"), { bursts: 22, sparks: 30, size: 9 });
}

// ---------- History ----------

const day = (id) => new Date(id).toLocaleString(lang, { numberingSystem: "latn", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
$("#past").addEventListener("click", async () => {
  $("#history").showModal();
  const games = await fetch("/history").then((r) => (r.ok ? r.json() : null), () => null);
  put($("#games"), !games ? `<p class="panel">${esc(t("history.failed"))}</p>` : games.length ? games.toReversed().map(pastGame).join("") : `<p class="panel">${esc(t("history.empty"))}</p>`);
});
// Games from before 2.1.0 kept the French name of the level and genre instead of their code: `or` shows it as is.
const genre = (id) => t(`genre.${id}`, { or: id });
function pastGame(g) {
  const teams = ranking(g.teams);
  const winners = teams.filter((team) => team.rank === 1);
  const n = g.rounds.filter((r) => !r.duel).length;
  const facts = [t("history.level", { level: t(`level.${g.level}`, { or: g.level }) }), t(g.multiple ? "setup.choice" : "setup.typed"), g.finished && n === g.count ? t("history.rounds", { n }) : t("history.roundsOf", { n, total: g.count }), g.period.join(" – ")];
  const marks = (r) => teams.filter(({ i }) => !r.duel || r.duel.includes(i)).map(({ i, name }) => {
    const { answer = {}, marks = {} } = r.results[i] ?? {};
    const won = Object.values(marks).filter(Boolean).length;
    const given = ["artist", "title", "year"].map((f) => answer[f]?.trim()).filter(Boolean).map((text) => `<bdi>${esc(text)}</bdi>`).join(" · ");
    return `<li style="--team:${TEAM_COLORS[i]}"><span class="chip"></span><b dir="auto">${esc(name)}</b><span>${given || esc(t("game.noAnswer"))}</span><em><bdi dir="ltr">${r.duel ? (won ? "✓" : "✗") : won ? `+${won}` : "0"}</bdi></em></li>`;
  }).join("");
  const about = (r) => [r.duel && t("game.tiebreak"), r.kind ? t(r.kind === "series" ? "field.series" : "field.film") : genre(r.style), ["image", "video"].includes(r.sort) && t(`phase.${r.sort}`), r.song && t("track.music", { song: r.song })].filter(Boolean).join(" · ");
  return `<details class="panel"><summary><strong>${esc(day(g.id))}</strong><span>${esc(winners.length > 1 ? t("history.tie") : t("history.winner", { name: winners[0].name }))}</span><small>${esc(facts.join(" · "))}</small></summary>
    <ol class="standing">${teams.map(({ i, name, rank, score }) => `<li style="--team:${TEAM_COLORS[i]}"><span class="chip"></span>${rank}. <b dir="auto">${esc(name)}</b> ${esc(points(score))}</li>`).join("")}</ol>
    <p>${esc(g.styles.map(genre).join(" · "))}</p>
    <ol class="played">${g.rounds.map((r) => `<li><div><b><bdi>${esc(r.title)}</bdi></b> <span><bdi>${esc(r.artist)}</bdi> · ${r.year}</span><small>${esc(about(r))}</small></div><ul>${marks(r)}</ul></li>`).join("")}</ol></details>`;
}

// Keeps the screen from sleeping during the party.
const awake = () => document.hidden || navigator.wakeLock?.request("screen").catch(() => {});
document.addEventListener("visibilitychange", awake);
awake();

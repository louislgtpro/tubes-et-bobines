import { $, clearSky, clock, connect, esc, fieldNames, fireworks, list, note, pixels, points, put, ranking, sort, t, TEAM_COLORS } from "/common.js";
import { digitsOnly } from "/i18n.js";

const fields = ["artist", "title", "year"].map((id) => $(`#${id}`));
const tick = clock($("#bar"), $("#digits"));
let link, state, round, fresh, pending;

put($("#logo"), pixels("TUBES &") + pixels("BOBINES"));

const show = (view, phase = view) => {
  document.body.dataset.phase = phase;
  for (const s of document.querySelectorAll("section")) s.hidden = s.dataset.on !== view;
};

// The phone stays connected even without a team: that way the home screen follows the game being set up.
let code = "";
let notice = "";
let asked = false; // code just typed or scanned, not remembered from a past game
function join(next, typed = false) {
  asked = typed;
  link?.stop();
  code = next;
  link = connect(() => `code=${code}`, receive, (online) => {
    fresh = online;
    $("#offline").hidden = online;
  });
}

function welcome(solo, locked = false) {
  $("#head").hidden = true;
  $("#bar").dataset.run = "wait";
  $("#unlock").hidden = !locked;
  $("#join").hidden = locked || solo;
  $("#enter").hidden = locked || !solo;
  for (const p of document.querySelectorAll(".error")) p.textContent = notice;
  show("join");
}

const rows = (teams, me) =>
  `<ol class="ranks">${ranking(teams).map(({ i, name, rank, score }) => `<li style="--team:${TEAM_COLORS[i]}"${i === me ? ' class="me"' : ""}><b>${rank}</b><span dir="auto">${esc(name)}</span><strong>${score}</strong></li>`).join("")}</ol>`;

function receive(message) {
  if (message.type === "password") {
    // Already given on this phone: sent again automatically after a dropout or a reload.
    if (!message.error && localStorage.getItem("password")) return link.send("password", { password: localStorage.getItem("password") });
    if (message.error?.[0] !== "error.attempts") localStorage.removeItem("password"); // too many tries: the saved one may well be right
    notice = message.error ? t(...message.error) : "";
    return welcome(false, true);
  }
  if (message.type === "welcome") {
    code = message.code;
    return localStorage.setItem("code", code);
  }
  if (message.type === "refused") {
    notice = t(...message.error);
    return welcome(true);
  }
  if (message.type === "unknown") {
    if (asked && !message.solo) notice = t("phone.unknown");
    if (code) localStorage.removeItem("code");
    code = "";
    asked = false;
    state = round = null;
    return welcome(message.solo);
  }
  if (message.type === "replaced") {
    localStorage.removeItem("code");
    notice = t("phone.replaced");
    return join("");
  }
  notice = "";
  asked = false;
  const before = state?.phase;
  state = message;
  const { phase } = state;
  if (phase !== before) clearSky($("#sky"));
  if (phase !== "playing" && phase !== "answering") round = null; // the fields start empty again next round
  if (phase === "setup") {
    $("#head").hidden = true;
    $("#wait-title").textContent = t("phone.setup");
    $("#wait-text").textContent = t("phone.setupText");
    tick(state);
    return show("wait", "lobby");
  }

  if (code) localStorage.setItem("code", code);
  const team = state.teams[state.me];
  $("#head").hidden = false;
  $("#head").style.setProperty("--team", TEAM_COLORS[state.me]);
  $("#team").textContent = team.name;
  const duel = Boolean(state.duel); // tie-break
  $("#round").textContent = !state.round || phase === "finished" ? "" : duel ? t("game.tiebreak") : `${state.round}/${state.count}`;
  $("#score").textContent = points(team.score);
  tick(state, fresh);
  $("#bar b").textContent = t(`phase.${sort(state)}`);

  if (duel && !team.duel && phase !== "finished") {
    // Not tied for first place: nothing to answer, just watch.
    $("#wait-title").textContent = t("game.tiebreak");
    $("#wait-text").textContent = t("phone.tiebreakWatch", { names: list(state.teams.filter((other) => other.duel).map((other) => other.name)) });
    show("wait", phase);
  } else if (phase === "lobby") {
    $("#wait-title").textContent = state.solo ? t("phone.welcome", { name: team.name }) : t("phone.welcomeTeam");
    $("#wait-text").textContent = t(state.multiple ? "phone.factsChoice" : "phone.facts", { n: state.count, level: t(`level.${state.level}`) });
    show("wait", phase);
  } else if (phase === "ready") {
    $("#wait-title").textContent = duel ? t("game.tiebreak") : t({ image: "phone.image", video: "phone.video", clip: "phone.track" }[sort(state)], { n: state.round });
    $("#wait-text").textContent = t(duel ? "game.tiebreakRule" : { image: "phone.imageText", video: "phone.videoText", clip: "phone.trackText" }[sort(state)]);
    show("wait", phase);
  } else if (phase === "playing" || phase === "answering") {
    if (round !== state.round) {
      round = state.round;
      $("#still").removeAttribute("src"); // the same address can come back in a later game
      for (const f of fields) f.value = state.answer[f.name] ?? "";
      drawChoices();
    } else if (fresh && !team.submitted) flush(); // network dropout: what is written here is newer than what the server has
    const still = state.image ? `/image?n=${round}` : "";
    if (still && $("#still").getAttribute("src") !== still) $("#still").src = still;
    $("#still").hidden = !still;
    const names = fieldNames(state);
    for (const f of fields) $(`label[for="${f.id}"]`).textContent = names[f.name];
    $("#answer").classList.toggle("duel", duel); // the title only
    $("#title").enterKeyHint = duel ? "send" : "next";
    $("#submit").hidden = duel && team.submitted; // one try: no editing
    for (const f of [...fields, ...document.querySelectorAll("#choices input")]) f.disabled = team.submitted;
    $("#submit").className = `key ${team.submitted ? "sun" : "teal"}`;
    put($("#submit"), `<span>${esc(t(team.submitted ? "phone.edit" : "phone.submit"))}</span>`);
    $("#cue").textContent = t(team.submitted ? "phone.sent" : phase !== "playing" ? "phone.hurry" : { image: "phone.look", video: "phone.watch", clip: "game.listen" }[sort(state)]);
    show("answer", phase);
  } else if (phase === "locked") {
    document.activeElement?.blur();
    $("#wait-title").textContent = t("phone.timeUp");
    $("#wait-text").textContent = t(team.submitted ? "phone.lockedDone" : duel ? "phone.notSent" : state.multiple ? "phone.lockedUnticked" : "phone.lockedEmpty");
    show("wait", phase);
  } else if (phase === "revealed") {
    const { track } = state;
    const won = duel ? state.winner === state.me : Object.values(team.marks).filter(Boolean).length;
    const names = fieldNames(state);
    const line = (field) => {
      const good = team.marks[field];
      const given = team.answer[field]?.trim();
      return `<li class="${good ? "good" : "bad"}"><small>${esc(names[field])}</small><b><bdi>${esc(track[field])}</bdi></b>${good ? "" : `<span>${esc(given ? t("phone.you", { answer: given }) : t("game.noAnswer"))}</span>`}<i dir="ltr" aria-label="${esc(t(good ? "phone.right" : "phone.wrong"))}">${duel ? (good ? "✓" : "✗") : good ? "+1" : "0"}</i></li>`;
    };
    const gain = duel ? (won ? `<h2 class="gain">${esc(t("phone.victory"))}</h2>` : "") : `<div class="gain">${pixels(`+${won}`)}</div>`;
    put($("#result"), `${gain}<ul class="marks">${Object.keys(team.marks).map(line).join("")}</ul>${note(track) && `<p class="note">${esc(note(track))}</p>`}${rows(state.teams, state.me)}`);
    show("result", phase);
    if (before !== "revealed" && !fresh && won) fireworks($("#sky"), { bursts: 1 + won, sparks: 14, size: 6 });
  } else if (phase === "finished") {
    const places = ranking(state.teams);
    const { rank } = places.find(({ i }) => i === state.me);
    const tied = places.filter((place) => place.rank === 1).length > 1;
    put($("#final"), `<div class="gain">${pixels(`${rank}/${state.teams.length}`)}</div><h2>${esc(t(rank > 1 ? "phone.over" : tied ? "final.tie" : "phone.victory"))}</h2>${rows(state.teams, state.me)}`);
    show("finished", phase);
    if (before !== "finished" && rank === 1) fireworks($("#sky"), { bursts: 5, sparks: 14, size: 6 });
  }
  fresh = false;
}

// Multiple choice: four boxes per answer, instead of fields to fill in. A film shows under its English or original title (`labels`), but the answer sent is its catalogue title.
function drawChoices() {
  const { choices, labels, answer } = state;
  $("#written").hidden = Boolean(choices);
  $("#year").parentElement.hidden = Boolean(choices);
  $("#choices").hidden = !choices;
  const names = fieldNames(state);
  put($("#choices"), choices ? Object.entries(choices).map(([field, list]) => `<fieldset class="${field}"><legend>${esc(names[field])}</legend>${list.map((value) => `<label><input type="radio" name="pick-${field}" data-field="${field}" value="${esc(value)}"${answer[field] === value ? " checked" : ""}><span dir="auto">${esc((field === "title" && labels?.[value]) || value)}</span></label>`).join("")}</fieldset>`).join("") : "");
}

const values = () => state?.choices
  ? Object.fromEntries(fields.map((f) => [f.name, $(`#choices [data-field="${f.name}"]:checked`)?.value ?? ""]))
  : Object.fromEntries(fields.map((f) => [f.name, f.value]));
// The server always keeps the last typed text: that is what gets submitted when time runs out.
function flush() {
  clearTimeout(pending);
  if (round) link.send("draft", values());
}

// A year is written in digits only: everything else is removed while typing, even pasted or dictated.
$("#year").addEventListener("input", ({ target }) => (target.value = digitsOnly(target.value).slice(0, 4)));
$("#answer").addEventListener("input", () => {
  clearTimeout(pending);
  pending = setTimeout(flush, 150);
});
$("#answer").addEventListener("change", flush);
document.addEventListener("visibilitychange", () => document.hidden && flush());
$("#answer").addEventListener("submit", (event) => {
  event.preventDefault();
  clearTimeout(pending);
  // The keyboard's “Next” key moves to the following field; it only submits from the year.
  const next = fields[fields.indexOf(document.activeElement) + 1];
  if (!state.choices && !state.duel && next && document.activeElement !== $("#submit")) return next.focus();
  if (state.teams[state.me].submitted) return link.send("edit");
  document.activeElement?.blur();
  link.send("submit", values());
});
$("#submit").addEventListener("click", () => $("#submit").focus()); // iOS does not give buttons focus
$("#join").addEventListener("submit", (event) => {
  event.preventDefault();
  notice = "";
  join($("#code").value.trim().toUpperCase(), true);
});
$("#unlock").addEventListener("submit", (event) => {
  event.preventDefault();
  notice = "";
  localStorage.setItem("password", $("#password").value);
  link.send("password", { password: $("#password").value });
});
$("#enter").addEventListener("submit", (event) => {
  event.preventDefault();
  notice = "";
  link.send("enter", { name: $("#name").value });
});

// Keyboard open: the page takes the height left, and the current field stays visible.
const view = window.visualViewport;
function fit() {
  if (view.scale > 1.01) return; // pinch zoom
  document.body.style.setProperty("--vh", `${view.height}px`);
  document.body.style.setProperty("--top", `${view.offsetTop}px`);
  if (document.activeElement.matches("input")) document.activeElement.scrollIntoView({ block: "nearest" });
}
if (view) fit();
view?.addEventListener("resize", fit);
view?.addEventListener("scroll", fit);

show("join");
// Arrival by QR code: the team is in the address, which is cleaned so that a reload keeps the last team chosen.
const scanned = new URLSearchParams(location.search).get("code");
if (scanned) history.replaceState(null, "", location.pathname);
join(scanned?.toUpperCase().slice(0, 4) ?? localStorage.getItem("code") ?? "", Boolean(scanned));

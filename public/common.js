// Shared between the main screen and the phones.
import { translator } from "./i18n.js";

export const lang = globalThis.document?.documentElement.lang;
export const t = lang && translator(JSON.parse(document.querySelector("#texts").textContent), lang, true);
// Same in HTML: each value slipped into the sentence is wrapped in <bdi>, to highlight it.
export const rich = (key, values) => esc(t(key, values)).replace(/\u2068(.*?)\u2069/g, "<bdi>$1</bdi>");
// Isolated once joined, so that Spanish still sees the next name and writes “e Isabelle”, not “y Isabelle”.
export const list = (names, locale = lang) => new Intl.ListFormat(locale).formatToParts(names).map(({ type, value }) => (type === "element" ? `\u2068${value}\u2069` : value)).join("");

// A language choice applies to this device: kept in a cookie, which the server reads to write the page.
globalThis.document?.querySelector("#language").addEventListener("change", ({ target }) => {
  document.cookie = `lang=${target.value}; Path=/; Max-Age=31536000; SameSite=Lax`;
  location.reload();
});

export const TEAM_COLORS = ["#ff5a36", "#17b6a7", "#ffc700", "#ff8fc0", "#5b8cff", "#9ddc3c", "#a98bff", "#ffa04d", "#7fd8ff", "#e4574f", "#d9e34a", "#c9b79a"];
export const $ = (selector) => document.querySelector(selector);
export const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// 5×7 font drawn for the game: one base-32 character per row of 5 pixels.
const GLYPHS = {
  A: "ehhvhhh", B: "uhhuhhu", C: "ehggghe", D: "uhhhhhu", E: "vgguggv", F: "vgguggg", G: "ehgnhhe", H: "hhhvhhh", I: "e44444e", J: "72222ic",
  K: "hikokih", L: "ggggggv", M: "hrllhhh", N: "hhpljhh", O: "ehhhhhe", P: "uhhuggg", Q: "ehhhlid", R: "uhhukih", S: "fgge11u", T: "v444444",
  U: "hhhhhhe", V: "hhhhha4", W: "hhhllla", X: "hha4ahh", Y: "hhha444", Z: "v1248gv", É: "24vgugv", È: "84vgugv",
  0: "ehjlphe", 1: "4c4444e", 2: "eh1248v", 3: "v2421he", 4: "26aiv22", 5: "vgu11he", 6: "68guhhe", 7: "v124888", 8: "ehhehhe", 9: "ehhf12c",
  "-": "000v000", "+": "044v440", "!": "4444404", "?": "eh12404", "/": "1122448", ":": "0440440", "&": "cik8lid",
};

export function pixels(text) {
  const chars = [...String(text).toUpperCase()];
  let path = "";
  chars.forEach((c, i) =>
    [...(GLYPHS[c] ?? "0000000")].forEach((row, y) => {
      for (let x = 0; x < 5; x++) if (parseInt(row, 32) & (16 >> x)) path += `M${i * 6 + x} ${y}h1v1h-1z`;
    }),
  );
  return `<svg class="px" viewBox="0 0 ${chars.length * 6 - 1} 7" style="aspect-ratio:${chars.length * 6 - 1}/7" role="img" aria-label="${esc(text)}"><path d="${path}"/></svg>`;
}

// Only touches the DOM if the content changes: avoids restarting the animations on each message.
const last = new WeakMap();
export function put(element, html) {
  if (last.get(element) === html) return;
  last.set(element, html);
  element.innerHTML = html;
}

export function connect(query, onMessage, onStatus) {
  let socket, retry;
  const open = () => {
    clearTimeout(retry);
    socket = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws?lang=${lang}&${query()}`);
    socket.onopen = () => onStatus(true);
    socket.onmessage = (event) => onMessage(JSON.parse(event.data));
    socket.onclose = () => {
      onStatus(false);
      retry = setTimeout(open, 1000);
    };
  };
  const wake = () => {
    if (!document.hidden && socket.readyState === WebSocket.CLOSED) open();
  };
  document.addEventListener("visibilitychange", wake);
  open();
  return {
    send: (type, data = {}) => socket.readyState === WebSocket.OPEN && socket.send(JSON.stringify({ type, ...data })),
    stop() {
      document.removeEventListener("visibilitychange", wake);
      socket.onclose = null;
      clearTimeout(retry);
      socket.close();
    },
  };
}

// Countdown + bar. The bar is a single CSS animation (transform) set to the time elapsed on the server side.
export function clock(bar, digits) {
  let key, interval;
  return (state, fresh) => {
    const [clip, answer] = state.times ?? [30, 30];
    bar.style.setProperty("--clip", clip);
    bar.style.setProperty("--answer", answer);
    const running = state.phase === "playing" || state.phase === "answering";
    if (!running) {
      clearInterval(interval);
      key = null;
      bar.dataset.run = state.phase === "ready" ? "wait" : "done";
      return;
    }
    if (key === state.round && !fresh) return;
    key = state.round;
    clearInterval(interval);
    const start = performance.now() - state.elapsed;
    bar.dataset.run = "";
    bar.offsetWidth; // restarts the animation
    bar.style.setProperty("--elapsed", `${-state.elapsed}ms`);
    bar.dataset.run = "go";
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      put(digits, pixels(String(Math.max(0, Math.ceil((t < clip ? clip : clip + answer) - t))).padStart(2, "0")));
    };
    tick();
    interval = setInterval(tick, 250);
  };
}

// Big-pixel fireworks; stops by itself.
export function fireworks(canvas, { bursts = 9, sparks = 26, size = 7 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = canvas.getContext("2d");
  const w = (canvas.width = canvas.clientWidth);
  const h = (canvas.height = canvas.clientHeight);
  const run = (canvas.run = {}); // a new volley cancels the previous one
  let list = [];
  let fired = 0;
  let next = 0;
  let before = performance.now();
  requestAnimationFrame(function frame(now) {
    if (canvas.run !== run) return;
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (fired < bursts && now >= next) {
      next = now + 260;
      const x = w * (0.12 + Math.random() * 0.76);
      const y = h * (0.12 + Math.random() * 0.4);
      const color = TEAM_COLORS[fired++ % TEAM_COLORS.length];
      for (let i = 0; i < sparks; i++) {
        const angle = (i / sparks) * Math.PI * 2;
        const speed = Math.min(w, h) * (i % 2 ? 0.62 : 0.36);
        list.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1.1 + Math.random() * 0.5, color: i % 4 ? color : "#fff4dc" });
      }
    }
    g.clearRect(0, 0, w, h);
    list = list.filter((p) => (p.life -= dt) > 0);
    for (const p of list) {
      p.vx *= 1 - 1.9 * dt;
      p.vy = p.vy * (1 - 1.9 * dt) + h * 0.35 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const s = p.life < 0.35 ? size / 2 : size;
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x / size) * size, Math.round(p.y / size) * size, s, s);
    }
    if (list.length || fired < bursts) requestAnimationFrame(frame);
    else g.clearRect(0, 0, w, h);
  });
}

export function clearSky(canvas) {
  canvas.run = null;
  canvas.width = canvas.clientWidth; // resizing clears
}

// What is being asked for, depending on whether the round is about a song, a film or a series, in music, image or video.
export const fieldNames = ({ kind, image, video }) =>
  kind
    ? { artist: t(!image && !video ? "field.composer" : kind === "film" ? "field.director" : "field.creator"), title: t(kind === "film" ? "field.film" : "field.series"), year: t(kind === "film" ? "field.released" : "field.aired") }
    : { artist: t("field.artist"), title: t("field.title"), year: t("field.year") };

// What the round plays: changes the wording of the time bar and announcements.
export const sort = ({ image, video }) => (image ? "image" : video ? "video" : "clip");
export const note = ({ with: names, song }) => (names?.length ? t("track.with", { names: list(names) }) : song ? t("track.music", { song }) : "");

export const ranking = (teams) =>
  teams
    .map((t, i) => ({ ...t, i, rank: 1 + teams.filter((o) => o.score > t.score || (o.score === t.score && o.won && !t.won)).length })) // `won`: came first in a tie-break
    .sort((a, b) => a.rank - b.rank || a.i - b.i);

export const points = (n) => t("points", { n });

// ---------- Sound (main screen) ----------

// Fade out: the last quarter of the clip, 5 seconds at most, on a smooth curve rather than a straight line.
const fadeLength = (length, rate) => Math.min(5 * rate, length / 4);
export const fadeOut = (left, total) => (left >= total ? 1 : Math.sin((Math.PI / 2) * (left / total)) ** 2);

// A decoded clip becomes a WAV file at a common average volume: otherwise a lone piano sounds like silence after a pop track.
// The fade is baked into the sound, because the iPad ignores volume settings made by a page.
export function evenVolume(channels, rate, seconds = Infinity) {
  let sum = 0;
  let peak = 0;
  for (const c of channels) for (const v of c) (sum += v * v), (peak = Math.max(peak, Math.abs(v)));
  const n = channels.length;
  const length = Math.min(channels[0].length, Math.round(seconds * rate));
  const fade = fadeLength(length, rate);
  const gain = peak && Math.min(0.16 / Math.sqrt(sum / (n * channels[0].length)), 0.98 / peak); // never any clipping
  const view = new DataView(new ArrayBuffer(44 + length * n * 2));
  const text = (at, word) => [...word].forEach((l, i) => view.setUint8(at + i, l.charCodeAt(0)));
  text(0, "RIFF"), view.setUint32(4, view.byteLength - 8, true), text(8, "WAVEfmt ");
  view.setUint32(16, 16, true), view.setUint16(20, 1, true), view.setUint16(22, n, true);
  view.setUint32(24, rate, true), view.setUint32(28, rate * n * 2, true), view.setUint16(32, n * 2, true), view.setUint16(34, 16, true);
  text(36, "data"), view.setUint32(40, view.byteLength - 44, true);
  for (let i = 0; i < length; i++) for (let c = 0; c < n; c++) view.setInt16(44 + (i * n + c) * 2, Math.round(channels[c][i] * gain * fadeOut(length - 1 - i, fade) * 32767), true);
  return view.buffer;
}

// Height (0 to 1) of the 20 spectrum bars at time “at”, smoothed with the previous bars.
export function spectrum(samples, at, before) {
  return before.map((old, bar) => {
    let re = 0;
    let im = 0;
    for (let i = 0; i < 64; i++) {
      const v = (samples[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 64));
      re += v * Math.cos((2 * Math.PI * bar * i) / 64);
      im += v * Math.sin((2 * Math.PI * bar * i) / 64);
    }
    const level = (20 * Math.log10(Math.hypot(re, im) / 64 + 1e-9) + 85) / 65;
    return Math.max(old * 0.9, Math.min(1, Math.max(0, level)));
  });
}

// “tubes” command: offers the update if there is one, then starts the game and opens the main screen. From the repository: bun tubes.js
import { existsSync } from "node:fs";
import { join } from "node:path";
import { localUrl, PORTS, REPOSITORY } from "./src/network.js";
import { systemLanguage, translator } from "./public/i18n.js";

const load = (name) => Bun.file(new URL(name, import.meta.url)).json();
const { version } = await load("package.json");
const lang = systemLanguage();
const t = translator(await load(`lang/${lang}.json`), lang);
const home = process.env.TUBES_HOME; // install folder, given by the installed command; absent from a git copy or a ZIP
const windows = process.platform === "win32";

const paint = (code) => (text) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text);
const [bold, dim, coral, sun, teal, red] = ["1", "2", "38;5;209", "38;5;220", "38;5;43", "31"].map(paint);
const tell = (text) => console.log(`  ${text}`);
const banner = () => console.log(`
  ${coral("╭───────────╮")}
  ${coral("│")} ${sun("◉")} ${teal("▂▄▆▄▂")} ${sun("◉")} ${coral("│")}  ${bold("Tubes & Bobines")} ${version}
  ${coral("╰─╱───────╲─╯")}  ${dim(t("cli.tagline"))}
`);

// The port where the game is already running, if it is.
async function running() {
  const found = await Promise.all(PORTS.map((port) => fetch(`${localUrl(port)}/version`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json()).then((it) => it?.name === "tubes-et-bobines", () => false)));
  return PORTS[found.indexOf(true)];
}

function openScreen(port) {
  const command = { darwin: ["open"], win32: ["cmd", "/c", "start"] }[process.platform] ?? ["xdg-open"];
  try {
    Bun.spawn([...command, localUrl(port)], { stdout: "ignore", stderr: "ignore" });
  } catch {} // no desktop: the address is written in the window
}

// Number of the latest published version; nothing if GitHub does not answer fast: the game does not wait for it.
async function latest() {
  const api = process.env.TUBES_RELEASES ?? `${REPOSITORY.replace("github.com", "api.github.com/repos")}/releases/latest`;
  const tag = await fetch(api, { signal: AbortSignal.timeout(3000) }).then((r) => r.json()).then((release) => release?.tag_name, () => undefined);
  return tag?.replace(/^v/, "");
}
const newer = (found) => Boolean(found) && Bun.semver.order(found, version) > 0;

// The installer also handles updates: it replaces the game in one go, once everything is downloaded, and does not touch played games.
async function install() {
  const script = windows ? ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dir, "install.ps1")] : ["sh", join(import.meta.dir, "install.sh")];
  const code = await Bun.spawn(script, { cwd: home, env: { ...process.env, TUBES_UPDATE: "1" }, stdio: ["inherit", "inherit", "inherit"] }).exited;
  if (code) tell(red(t("cli.updateFailed")));
  return !code;
}
const manual = () => tell(t("cli.manual", { command: existsSync(join(import.meta.dir, ".git")) ? "git pull" : REPOSITORY }));

async function play() {
  banner();
  const port = await running();
  if (port) {
    tell(`${t("cli.running")}\n`);
    return openScreen(port);
  }
  if (process.env.TUBES_UPDATED) tell(`${teal("✓")} ${t("cli.updated", { version })}\n`);
  else if (process.stdin.isTTY) {
    const found = await latest();
    if (newer(found)) {
      tell(`${sun("★")} ${bold(t("cli.newVersion", { new: found, old: version }))}`);
      tell(dim(`  ${REPOSITORY}/releases`));
      if (!home) manual();
      else if (prompt(`  ${t("cli.ask")}`)?.trim().toLowerCase() === "u" && (await install()))
        process.exit(await Bun.spawn([process.execPath, join(home, "app", "tubes.js")], { env: { ...process.env, TUBES_UPDATED: "1" }, stdio: ["inherit", "inherit", "inherit"] }).exited);
      console.log();
    }
  }
  if (home) process.env.HISTORY ??= join(home, "history.json");
  if (process.platform === "darwin") Bun.spawn(["caffeinate", "-i", "-w", String(process.pid)]).unref(); // the Mac does not fall asleep during the game
  openScreen((await import("./src/server.js")).port);
}

async function update() {
  const found = await latest();
  if (!found) return tell(red(t("cli.unreachable")));
  if (!newer(found)) return tell(`${teal("✓")} ${t("cli.latest", { version })}`);
  tell(`${sun("★")} ${bold(t("cli.newVersion", { new: found, old: version }))}`);
  if (!home) return manual();
  if (await running()) return tell(t("cli.stopFirst"));
  if (!(await install())) process.exitCode = 1;
}

function help() {
  banner();
  tell(bold(t("cli.usage")));
  const commands = [["tubes", "cli.helpPlay"], ["tubes update", "cli.helpUpdate"], ["tubes version", "cli.helpVersion"], ["tubes help", "cli.helpHelp"]];
  for (const [command, key] of commands) tell(`  ${coral(command.padEnd(15))}${t(key)}`);
  console.log();
}

const commands = { play, update, version: () => console.log(version), help };
const wanted = (process.argv[2] ?? "play").replace(/^--?/, "");
await (Object.hasOwn(commands, wanted) ? commands[wanted] : help)();

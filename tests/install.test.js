// Installs the game in a fake home folder, then updates it from a fake GitHub. Nothing touches the user's real folder.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const windows = process.platform === "win32";
const game = join(import.meta.dir, "..");
const root = mkdtempSync(join(tmpdir(), "tubes-install-"));
const home = join(root, "a folder"); // a space, as in many user names
const dir = windows ? join(home, "tubes-et-bobines") : join(home, ".tubes-et-bobines");
const command = windows ? ["cmd", "/c", join(dir, "bin", "tubes.cmd")] : [join(home, ".local", "bin", "tubes")];
const env = { ...process.env, HOME: home, LOCALAPPDATA: home, TUBES_KEEP_PATH: "1", SHELL: "/bin/sh", PORT: "4397", LANG: "en_US.UTF-8", LC_ALL: "en_US.UTF-8", NO_COLOR: "1", PATH: `${dirname(process.execPath)}${windows ? ";" : ":"}${process.env.PATH}` };
let published, github, other;

// The game cut down to what the installation runs, under a chosen version number
function archive(version) {
  const from = join(root, version);
  for (const name of ["tubes.js", join("src", "network.js"), "install.sh", "install.ps1", "lang", join("public", "i18n.js")]) cpSync(join(game, name), join(from, name), { recursive: true });
  writeFileSync(join(from, "package.json"), JSON.stringify({ type: "module", version }));
  Bun.spawnSync([windows ? join(process.env.SystemRoot, "System32", "tar.exe") : "tar", "-czf", `${version}.tar.gz`, "-C", from, "."], { cwd: root });
  return join(root, `${version}.tar.gz`);
}
async function run(cmd, more) {
  const program = Bun.spawn(cmd, { env: { ...env, ...more }, stdin: "ignore", stdout: "pipe", stderr: "pipe" });
  const [out, errors, code] = await Promise.all([new Response(program.stdout).text(), new Response(program.stderr).text(), program.exited]);
  return { out: out + errors, code };
}
const installed = async () => (await run([...command, "version"])).out.trim();

beforeAll(() => {
  mkdirSync(home);
  other = Bun.serve({ port: 4397, fetch: () => Response.json(null) }); // another program holds the game's port, as on some Windows machines
  github = Bun.serve({ port: 0, fetch: () => (published ? Response.json({ tag_name: published }) : new Response("", { status: 404 })) });
});
afterAll(() => {
  github.stop(true);
  other.stop(true);
  rmSync(root, { recursive: true, force: true });
});

test("install, update, damaged download: the game still works and keeps the games played", async () => {
  const update = (source) => run([...command, "update"], { TUBES_RELEASES: github.url.href, TUBES_SOURCE: source });
  const script = windows ? ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "install.ps1"] : ["sh", "install.sh"];
  const first = await run(script.map((part) => (part.startsWith("install.") ? join(game, part) : part)), { TUBES_SOURCE: archive("1.0.0") });
  expect([first.code, first.out]).toEqual([0, expect.stringContaining("Tubes & Bobines 1.0.0")]);
  expect(await installed()).toBe("1.0.0");
  const games = join(dir, "history.json");
  writeFileSync(games, "[]");

  expect((await update("nothing")).out).toContain("Could not check"); // GitHub does not answer
  published = "v1.0.0";
  expect((await update("nothing")).out).toContain("latest version (1.0.0)");
  published = "v1.1.0";
  const done = await update(archive("1.1.0"));
  expect([done.code, done.out]).toEqual([0, expect.stringContaining("Version 1.1.0 is available")]);
  expect(await installed()).toBe("1.1.0");

  published = "v1.2.0";
  const broken = join(root, "damaged.tar.gz");
  writeFileSync(broken, readFileSync(archive("1.2.0")).subarray(0, 2000));
  const failed = await update(broken);
  expect([failed.code, failed.out]).toEqual([1, expect.stringContaining("current version is unchanged")]);
  expect(await installed()).toBe("1.1.0");
  expect([existsSync(games), readFileSync(games, "utf8"), readdirSync(dir).filter((name) => name.startsWith("app"))]).toEqual([true, "[]", ["app"]]);
}, 90_000);

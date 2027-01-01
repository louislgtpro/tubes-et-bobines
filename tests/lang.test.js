// The twelve languages: nothing missing, nothing extra, and every sentence keeps its values.
import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { LEVELS, normalize, STYLES } from "../src/game.js";
import { list } from "../public/common.js";
import { chooseLanguage, digitsOnly, LANGUAGES, systemLanguage, translator } from "../public/i18n.js";

const ROOT = new URL("../", import.meta.url); // the game folder

const read = (name) => readFileSync(new URL(name, ROOT), "utf8");
const english = JSON.parse(read("lang/en.json"));
const slots = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

for (const lang of Object.keys(LANGUAGES))
  test(`${lang}: same sentences, same values, every plural form of the language`, () => {
    const texts = JSON.parse(read(`lang/${lang}.json`));
    expect(Object.keys(texts).sort()).toEqual(Object.keys(english).sort());
    const rules = new Intl.PluralRules(lang);
    const forms = [...new Set(Array.from({ length: 1001 }, (_, n) => rules.select(n)))];
    for (const [key, text] of Object.entries(texts)) {
      const wanted = slots(english[key].other ?? english[key]);
      if (typeof text === "string") {
        expect([key, typeof english[key] === "string" || forms.length === 1, text.trim() === text && text.length > 0, slots(text)]).toEqual([key, true, true, wanted]);
        continue;
      }
      expect([key, wanted.includes("{n}") || key === "setup.rounds", forms.filter((form) => !text[form])]).toEqual([key, true, []]);
      // "one player" can be written without a digit; every other value must stay
      for (const [form, words] of Object.entries(text)) expect([key, form, wanted.filter((slot) => !slots(words).includes(slot) && !(slot === "{n}" && /zero|one|two/.test(form))), slots(words).filter((slot) => !wanted.includes(slot))]).toEqual([key, form, [], []]);
    }
  });

// Every language addresses the reader politely. Only pronouns and endings can be spotted: familiar verb forms need a reader.
const FAMILIAR = {
  fr: /(?<!\p{L})(tu|toi|ton|ta|tes|te)(?!\p{L})|(?<!\p{L})t['’](?=\p{L})/giu,
  de: /(?<!\p{L})(du|dich|dir|dein(e[mnrs]?)?|euch|euer|eure[mnrs]?)(?![\p{L}=])/giu,
  es: /(?<!\p{L})(tú|tu|tus|te|ti|contigo|vosotros|vuestr[oa]s?)(?!\p{L})/giu,
  it: /(?<!\p{L})(tu|tuo|tua|tuoi|tue|ti)(?!\p{L})/giu,
  id: /(?<!\p{L})(kamu|kalian|\p{L}+mu)(?<!tamu|temu)(?!\p{L})/giu,
  "zh-Hans": /[你妳]/g,
  "zh-Hant": /[你妳]/g,
};

test("the reader is never addressed in the familiar form, in the game or in the READMEs", () => {
  for (const [code, familiar] of Object.entries(FAMILIAR))
    for (const path of [`lang/${code}.json`, `docs/README.${code}.md`]) expect([path, read(path).match(familiar)]).toEqual([path, null]);
});

test("every sentence the game asks for exists, and none is left unused", () => {
  const sources = ["public/host.html", "public/play.html", "public/host.js", "public/play.js", "public/common.js", "src/server.js", "tubes.js"].map(read).join("\n");
  const asked = [...sources.matchAll(/\{\{([\w.]+)\}\}|\b(?:t|rich|local)\("([\w.]+)"|\["(error\.\w+)"/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  expect(asked.filter((key) => !english[key])).toEqual([]);
  const built = [...STYLES.map((id) => `genre.${id}`), ...Object.keys(LEVELS).map((id) => `level.${id}`), ...[1, 2, 3, 4, 5, 6].map((n) => `team.${n}`), ...["image", "video", "clip"].map((id) => `phase.${id}`), ...["off", "starting", "on"].map((id) => `settings.${id}`)];
  expect(built.filter((key) => !english[key])).toEqual([]);
  expect(Object.keys(english).filter((key) => !built.includes(key) && !sources.includes(`"${key}"`) && !sources.includes(`{{${key}}}`))).toEqual([]);
});

test("device language: browser, system, Chinese scripts, English by default", () => {
  for (const [wanted, expected] of [["fr-FR,fr;q=0.9,en;q=0.8", "fr"], ["en;q=0.1,ru;q=0.9", "ru"], ["nl,de;q=0.5", "de"], ["zh-TW", "zh-Hant"], ["zh-HK", "zh-Hant"], ["zh-CN", "zh-Hans"], ["zh", "zh-Hans"], ["pt-PT", "pt-BR"], ["in-ID", "id"], ["ja", "en"], ["*", "en"], [null, "en"]]) expect([wanted, chooseLanguage(wanted)]).toEqual([wanted, expected]);
  expect([systemLanguage({ LANG: "ar_EG.UTF-8" }), systemLanguage({ LC_ALL: "C", LANG: "de_DE" })]).toEqual(["ar", "de"]);
});

test("plurals and digits: those of each language, always read as 0-9", () => {
  const say = translator({ a: { one: "{n} игра", few: "{n} игры", many: "{n} игр", other: "{n} игры" } }, "ru");
  expect([1, 3, 5, 21].map((n) => say("a", { n }))).toEqual(["1 игра", "3 игры", "5 игр", "21 игра"]);
  expect(translator({ a: "{n}" }, "ar")("a", { n: 1984 })).toMatch(/^1.?984$/);
  expect(["١٩٨٤", "۱۹۸۴", "१९८४", "１９８４", "19a8b4 !"].map(digitsOnly)).toEqual(Array(5).fill("1984"));
  expect(list(["Ana", "Isabelle"], "es")).toBe("\u2068Ana\u2069 e \u2068Isabelle\u2069"); // the next name decides between “y” and “e”
});

test("titles: English everywhere, except in the original language; no accepted alternative name is the title of another work", async () => {
  const titles = await Bun.file(new URL("data/titles.json", ROOT)).json(), works = new Map();
  for (const name of ["data/films.json", "data/images.json", "data/videos.json"]) for (const e of await Bun.file(new URL(name, ROOT)).json()) if (e.q) works.set(e.q, e);
  const shown = (title) => { const [q] = [...works].find(([, e]) => e.title === title); const { also, ...names } = titles[q]; return names; };
  expect(shown("Intouchables")).toEqual({ en: "The Intouchables", fr: "Intouchables" });
  expect(shown("Le Parrain")).toEqual({ en: "The Godfather" });
  expect(shown("La casa de papel")).toEqual({ en: "Money Heist", es: "La casa de papel" });
  expect(shown("Le Voyage de Chihiro")).toEqual({ en: "Spirited Away" });

  const owners = new Map();
  for (const [q, { also, ...names }] of Object.entries(titles)) for (const title of [works.get(q).title, ...Object.values(names)]) owners.set(normalize(title), (owners.get(normalize(title)) ?? new Set()).add(names.en));
  const wrong = Object.values(titles).flatMap(({ also = [], en }) => also.filter((name) => [...(owners.get(normalize(name)) ?? [])].some((other) => other !== en)).map((name) => [en, name]));
  expect(wrong).toEqual([]);
});

test("the README exists in every language, with the same commands, addresses and sections, and no dead link", () => {
  const fences = /^```[\s\S]*?^```/gm;
  const addresses = (s) => [...new Set(s.match(/https?:\/\/[^\s)"'<>\]]+/g))].sort();
  const headings = (s) => s.replace(fences, "").match(/^#{2,3} .+$/gm);
  const slug = (heading) => heading.replace(/^#+ /, "").toLowerCase().replace(/[^a-z0-9 -]/g, "").replaceAll(" ", "-");
  const original = read("README.md");
  for (const code of Object.keys(LANGUAGES)) {
    const path = code === "en" ? "README.md" : `docs/README.${code}.md`;
    const text = read(path);
    expect([code, text.match(fences)]).toEqual([code, original.match(fences)]);
    expect([code, addresses(text)]).toEqual([code, addresses(original)]);
    expect([code, headings(text).map((h) => h.split(" ")[0])]).toEqual([code, headings(original).map((h) => h.split(" ")[0])]);
    const bar = text.slice(0, text.indexOf("<img"));
    expect([code, Object.values(LANGUAGES).filter((name) => !bar.includes(`>${name}<`))]).toEqual([code, []]);
    const anchors = new Set(code === "en" ? headings(text).map(slug) : [...text.matchAll(/<a id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, target] of text.replace(fences, "").matchAll(/(?:\]\(|(?:src|href)=")([^)"\s]+)/g)) {
      if (/^https?:/.test(target)) continue;
      const [file, anchor] = target.split("#");
      if (file) expect([path, target, existsSync(new URL(file, new URL(path, ROOT)))]).toEqual([path, target, true]);
      else expect([path, target, anchors.has(anchor)]).toEqual([path, target, true]);
    }
  }
});

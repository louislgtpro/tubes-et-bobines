// Languages and translation: shared between the server, the launcher and the pages. The texts are in lang/.
export const LANGUAGES = {
  en: "English", fr: "Français", es: "Español", de: "Deutsch", it: "Italiano", "pt-BR": "Português (Brasil)", id: "Bahasa Indonesia",
  ru: "Русский", ar: "العربية", hi: "हिन्दी", "zh-Hans": "简体中文", "zh-Hant": "繁體中文",
};

const full = (tag) => new Intl.Locale(tag).maximize();

// Language wanted by a browser (“zh-TW,fr;q=0.8”) or by the system (“fr_FR.UTF-8”); English by default.
export function chooseLanguage(wanted) {
  const tags = String(wanted ?? "").split(",").map((part) => part.trim().split(/\s*;\s*q=/)).sort((a, b) => (b[1] ?? 1) - (a[1] ?? 1));
  for (const [tag] of tags) {
    try {
      const { language, script } = full(tag.replace(/[.@].*/, "").replaceAll("_", "-"));
      const found = Object.keys(LANGUAGES).find((code) => full(code).language === language && (language !== "zh" || full(code).script === script));
      if (found) return found;
    } catch {} // “*”, “C”: not a language
  }
  return "en";
}

// Terminal language: environment variables (Mac, Linux), otherwise the system's (Windows).
export const systemLanguage = (env = process.env) => chooseLanguage([env.LC_ALL, env.LC_MESSAGES, env.LANG].find((l) => l && !/^(C|POSIX)\b/.test(l)) ?? Intl.DateTimeFormat().resolvedOptions().locale);

// One sentence per key, where {n} is replaced by its value. Plurals follow each language's rules (Russian has four, Arabic six).
// `isolate`: in a page, a name or title written in the other direction does not disturb the sentence around it.
export function translator(texts, lang, isolate = false) {
  const plural = new Intl.PluralRules(lang);
  const number = new Intl.NumberFormat(lang, { numberingSystem: "latn" });
  return (key, values = {}) => {
    const text = texts[key] ?? values.or ?? key;
    const form = typeof text === "string" ? text : text[plural.select(values.n)] ?? text.other;
    return form.replace(/\{(\w+)\}/g, (_, name) => (typeof values[name] === "number" ? number.format(values[name]) : isolate ? `\u2068${values[name]}\u2069` : values[name]));
  };
}

// Arabic, Persian, Hindi or full-width digits, brought back to 0-9; everything else is removed.
export const digitsOnly = (text) => String(text).replace(/[٠-٩۰-۹०-९０-９]/g, (c) => (c.charCodeAt(0) - (c < "۰" ? 0x660 : c < "०" ? 0x6f0 : c < "０" ? 0x966 : 0xff10))).replace(/[^0-9]/g, "");

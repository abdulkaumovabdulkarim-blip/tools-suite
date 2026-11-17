export const LANGS = ["ru", "en"];
export const DEFAULT_LANG = "ru";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const isLang = (l) => LANGS.includes(l);

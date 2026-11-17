import { TOOLS } from "@/lib/tools-meta";
import { LANGS, SITE_URL } from "@/lib/site";

export default function sitemap() {
  const now = new Date();
  const langs = (path) => Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}${path}`]));
  const entries = [];
  for (const l of LANGS) {
    entries.push({ url: `${SITE_URL}/${l}`, lastModified: now, changeFrequency: "weekly", priority: 1, alternates: { languages: langs("") } });
    for (const t of TOOLS) {
      entries.push({ url: `${SITE_URL}/${l}/${t.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8, alternates: { languages: langs(`/${t.slug}`) } });
    }
  }
  return entries;
}

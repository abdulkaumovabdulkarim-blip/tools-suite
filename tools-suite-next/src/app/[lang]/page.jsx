import { notFound } from "next/navigation";
import { LANGS, isLang } from "@/lib/site";
import { UI } from "@/lib/ui";
import { TOOLS } from "@/lib/tools-meta";
import HomeGrid from "@/components/HomeGrid";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const ui = UI[lang];
  const description = ui.homeDesc(TOOLS.length);
  return {
    title: { absolute: ui.homeTitle },
    description,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, `/${l}`])), "x-default": "/ru" },
    },
    openGraph: { title: ui.homeTitle, description, url: `/${lang}`, siteName: "Tools Suite", locale: ui.locale, type: "website", images: ["/logo.png"] },
    twitter: { card: "summary", title: ui.homeTitle, description },
  };
}

export default async function Home({ params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const ui = UI[lang];
  const items = TOOLS.map((t) => ({ slug: t.slug, cat: t.cat, catLabel: ui.cats[t.cat], name: t[lang].n, desc: t[lang].d }));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-mono text-2xl font-bold">{ui.homeH1}</h1>
        <p className="mt-1 text-sm text-zinc-600">{ui.homeIntro}</p>
      </div>
      <HomeGrid lang={lang} items={items} cats={Object.entries(ui.cats)} labels={{ all: ui.all, search: ui.search, noResults: ui.noResults }} />
    </div>
  );
}

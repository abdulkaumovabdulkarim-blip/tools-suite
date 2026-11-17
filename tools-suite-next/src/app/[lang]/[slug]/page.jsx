import Link from "next/link";
import { notFound } from "next/navigation";
import { LANGS, SITE_URL, isLang } from "@/lib/site";
import { UI } from "@/lib/ui";
import { TOOLS, bySlug } from "@/lib/tools-meta";
import ToolLoader from "@/components/ToolLoader";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => TOOLS.map((t) => ({ lang, slug: t.slug })));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const tool = bySlug(slug);
  if (!isLang(lang) || !tool) return {};
  const ui = UI[lang];
  const c = tool[lang];
  const title = `${c.n} ${ui.titleSuffix}`;
  return {
    title: { absolute: title },
    description: c.d,
    alternates: {
      canonical: `/${lang}/${slug}`,
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, `/${l}/${slug}`])), "x-default": `/ru/${slug}` },
    },
    openGraph: { title, description: c.d, url: `/${lang}/${slug}`, siteName: "Tools Suite", locale: ui.locale, type: "website", images: ["/logo.png"] },
    twitter: { card: "summary", title, description: c.d },
  };
}

export default async function ToolPage({ params }) {
  const { lang, slug } = await params;
  const tool = bySlug(slug);
  if (!isLang(lang) || !tool) notFound();
  const ui = UI[lang];
  const c = tool[lang];
  const related = TOOLS.filter((t) => t.cat === tool.cat && t.slug !== slug).slice(0, 4);
  const url = `${SITE_URL}/${lang}/${slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: c.n,
      description: c.d,
      url,
      inLanguage: lang,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: ui.home, item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: c.n, item: url },
      ],
    },
  ];

  const box = "rounded-none border-2 border-zinc-900 bg-white p-4 md:p-6";
  return (
    <article className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div>
        <Link href={`/${lang}`} className="inline-block rounded-none border-2 border-zinc-900 bg-white px-4 py-2 font-mono text-sm font-bold hover:border-orange-600 hover:text-orange-600">
          {ui.back}
        </Link>
        <h1 className="mt-4 font-mono text-2xl font-bold">{c.n}</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-700">{c.i}</p>
      </div>

      <section className={`${box} min-h-72`} aria-label={c.n}>
        <ToolLoader id={tool.id} />
      </section>

      <section className={box}>
        <h2 className="mb-3 font-mono text-lg font-bold">{ui.how}</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {c.s.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className={box}>
        <h2 className="mb-3 font-mono text-lg font-bold">{ui.faq}</h2>
        <div className="space-y-2">
          {c.f.map(([q, a]) => (
            <details key={q} className="rounded-none border border-zinc-900 bg-zinc-50 p-3">
              <summary className="cursor-pointer font-mono text-sm font-bold">{q}</summary>
              <p className="mt-2 text-sm text-zinc-700">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="mb-3 font-mono text-lg font-bold">{ui.related}</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((t) => (
              <Link key={t.slug} href={`/${lang}/${t.slug}`} className="rounded-none border-2 border-zinc-900 bg-white px-3 py-2 font-mono text-sm font-bold hover:border-orange-600 hover:text-orange-600">
                {t[lang].n}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

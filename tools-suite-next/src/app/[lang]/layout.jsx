import "../globals.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LANGS, SITE_URL, isLang } from "@/lib/site";
import { UI } from "@/lib/ui";
import { LangProvider } from "@/lib/i18n";
import LangSwitcher from "@/components/LangSwitcher";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Tools Suite",
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const ui = UI[lang];
  return (
    <html lang={lang}>
      <body className="flex min-h-screen flex-col rounded-none bg-zinc-100 text-zinc-900">
        <LangProvider lang={lang}>
          <header className="rounded-none border-b-2 border-zinc-900 bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
              <Link href={`/${lang}`} className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="Tools Suite" width="40" height="40" className="h-10 w-10 rounded-none" />
                <div>
                  <div className="font-mono text-lg font-bold tracking-tight">TOOLS SUITE</div>
                  <div className="text-xs text-zinc-600">{ui.subtitle}</div>
                </div>
              </Link>
              <div className="shrink-0"><LangSwitcher lang={lang} label={ui.langLabel} /></div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6">{children}</main>
        </LangProvider>
      </body>
    </html>
  );
}

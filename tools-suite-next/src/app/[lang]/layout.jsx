import "../globals.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LANGS, SITE_URL, isLang } from "@/lib/site";
import { UI } from "@/lib/ui";
import { LangProvider } from "@/lib/i18n";
import AdSlot from "@/components/AdSlot";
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
              <Link href={`/${lang}`} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="Tools Suite" width="40" height="40" className="h-10 w-10 rounded-none" />
                <div>
                  <div className="font-mono text-lg font-bold tracking-tight">TOOLS SUITE</div>
                  <div className="text-xs text-zinc-600">{ui.subtitle}</div>
                </div>
              </Link>
              <LangSwitcher lang={lang} label={ui.langLabel} />
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-7xl flex-1 gap-4 px-4 py-6">
            <aside className="hidden lg:block"><AdSlot className="h-[600px] w-[300px]" label="300×600" /></aside>
            <main className="min-w-0 flex-1">{children}</main>
            <aside className="hidden lg:block"><AdSlot className="h-[600px] w-[300px]" label="300×600" /></aside>
          </div>

          <footer className="rounded-none border-t-2 border-zinc-900 bg-white py-4">
            <div className="flex justify-center px-4"><AdSlot className="h-[90px] w-full max-w-[728px]" label="728×90" /></div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}

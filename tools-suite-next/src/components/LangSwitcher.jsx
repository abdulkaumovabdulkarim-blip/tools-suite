"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS } from "@/lib/site";

export default function LangSwitcher({ lang, label }) {
  const pathname = usePathname() || `/${lang}`;
  const rest = pathname.split("/").slice(2).join("/");
  const href = (l) => `/${l}${rest ? "/" + rest : ""}`;
  return (
    <nav aria-label={label} className="flex">
      {LANGS.map((l) => (
        <Link
          key={l}
          href={href(l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          className={`rounded-none border-2 px-3 py-2 font-mono text-sm font-bold ${l === lang ? "border-orange-600 bg-orange-600 text-white" : "border-zinc-900 bg-white text-zinc-900 hover:border-orange-600 hover:text-orange-600"} ${l !== LANGS[0] ? "-ml-0.5" : ""}`}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

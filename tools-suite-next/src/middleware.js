import { NextResponse } from "next/server";

const LANGS = ["ru", "en"];

// Адреса без языкового префикса отправляем на /ru или /en по Accept-Language.
// В Next.js 16 файл называется proxy.js (функция proxy), логика та же.
export function middleware(req) {
  const { pathname } = req.nextUrl;
  if (LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const accept = (req.headers.get("accept-language") || "").toLowerCase();
  const lang = /^(ru|uk|be|kk|uz)/.test(accept.trim()) ? "ru" : "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };

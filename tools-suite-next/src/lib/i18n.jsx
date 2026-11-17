"use client";
import { createContext, useContext } from "react";
import { EN } from "./dict";

let current = "ru";
const Ctx = createContext("ru");

export function LangProvider({ lang, children }) {
  current = lang;
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
// Ключ — русская строка из кода; для EN берётся перевод из dict.js
export function useT() {
  const lang = useContext(Ctx);
  return (key) => (lang === "en" ? EN[key] ?? key : key);
}
export const getLocale = () => (current === "en" ? "en-US" : "ru-RU");

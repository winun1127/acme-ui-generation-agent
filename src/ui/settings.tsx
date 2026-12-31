"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { tr, type Lang, type T } from "~/lib/i18n";

type Theme = "light" | "dark";
type Settings = { lang: Lang; theme: Theme; t: T; setLang: (l: Lang) => void; setTheme: (t: Theme) => void };
const Ctx = createContext<Settings | null>(null);
export const useSettings = () => useContext(Ctx)!;
export const links = { portfolio: "https://winun1127.github.io", source: "https://github.com/winun1127/acme-ui-generation-agent" };

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const saved = localStorage.getItem("acme-lang");
    const asked = new URLSearchParams(location.search).get("lang");
    const pick = asked ?? saved ?? (navigator.language.startsWith("ko") ? "ko" : "en");
    setLang(pick === "en" ? "en" : "ko");
    setTheme(localStorage.getItem("acme-theme") === "dark" ? "dark" : "light");
  }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dataset.theme = theme; }, [lang, theme]);
  return (
    <Ctx value={{ lang, theme, t: tr(lang), setLang: (l) => { setLang(l); localStorage.setItem("acme-lang", l); }, setTheme: (x) => { setTheme(x); localStorage.setItem("acme-theme", x); } }}>
      {children}
    </Ctx>
  );
}

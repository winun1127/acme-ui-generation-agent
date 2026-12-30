"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, IconButton } from "@/components/acme";
import { cx } from "@/lib/cx";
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

export function Header() {
  const { lang, theme, t, setLang, setTheme } = useSettings();
  const path = usePathname();
  const nav = [{ href: "/", label: t("make") }, { href: "/design-system", label: t("system") }];
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 bg-rail px-3 text-on-rail sm:px-5">
      <Link href="/" className="mr-2 flex min-w-0 items-center gap-2.5 sm:mr-6">
        <span className="grid size-8 shrink-0 place-items-center rounded-edge bg-brand text-on-brand"><Icon name="anvil" /></span>
        <span className="hidden truncate text-body font-bold md:block">{t("title")}</span>
      </Link>
      <nav className="flex h-full">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className={cx("flex items-center border-b-3 px-3 pt-0.75 text-label font-semibold whitespace-nowrap -outline-offset-2", path === n.href ? "border-b-brand" : "border-b-transparent hover:bg-rail-raised")}>{n.label}</Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center">
        <button type="button" lang={lang === "ko" ? "en" : "ko"} onClick={() => setLang(lang === "ko" ? "en" : "ko")} className="h-10 rounded-edge px-3 text-label font-semibold hover:bg-rail-raised">{lang === "ko" ? "English" : "한국어"}</button>
        <IconButton icon={theme === "light" ? "moon" : "sun"} label={t("theme")} onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="text-on-rail hover:bg-rail-raised hover:text-on-rail" />
      </div>
    </header>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { DATA, type Lang } from "./data";

export type { Lang };
export const LANGS: Lang[] = ["en", "fa", "ps"];
export const LABEL: Record<Lang, string> = { en: "EN", fa: "دری", ps: "پښتو" };
export const T = DATA.T as Record<Lang, Record<string, string>>;

/** Runs a DOM update inside a circular View Transition when the browser supports it. */
export function vt(update: () => void, origin?: HTMLElement | null) {
  const root = document.documentElement;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (origin) {
    const r = origin.getBoundingClientRect();
    root.style.setProperty("--vx", r.left + r.width / 2 + "px");
    root.style.setProperty("--vy", r.top + r.height / 2 + "px");
  }
  if (doc.startViewTransition && !reduce) doc.startViewTransition(() => flushSync(update));
  else update();
}

const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } },
};
export { store };

function initialLang(): Lang {
  const v = store.get("lang");
  if (v === "en" || v === "fa" || v === "ps") return v;
  const n = (navigator.language || "en").toLowerCase();
  if (n.startsWith("ps")) return "ps";
  if (n.startsWith("fa") || n.startsWith("prs")) return "fa";
  return "en";
}

interface Ctx { lang: Lang; rtl: boolean; t: (k: string) => string; setLang: (l: Lang, origin?: HTMLElement | null) => void }
const C = createContext<Ctx>(null as unknown as Ctx);
export const useLang = () => useContext(C);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(initialLang);
  const rtl = lang !== "en";
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    store.set("lang", lang);
  }, [lang, rtl]);
  const setLang = useCallback((l: Lang, origin?: HTMLElement | null) => vt(() => set(l), origin), []);
  const value = useMemo<Ctx>(() => ({ lang, rtl, setLang, t: (k) => T[lang][k] ?? k }), [lang, rtl, setLang]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

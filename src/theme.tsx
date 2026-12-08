import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { store, vt } from "./i18n";

type Theme = "dark" | "light";
interface Ctx { theme: Theme; toggle: (origin?: HTMLElement | null) => void }
const C = createContext<Ctx>(null as unknown as Ctx);
export const useTheme = () => useContext(C);

function initial(): Theme {
  const s = store.get("theme");
  if (s === "dark" || s === "light") return s;
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, set] = useState<Theme>(initial);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    store.set("theme", theme);
  }, [theme]);
  const toggle = useCallback((o?: HTMLElement | null) => vt(() => set((t) => (t === "dark" ? "light" : "dark")), o), []);
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

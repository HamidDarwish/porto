import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LABEL, LANGS, useLang } from "../i18n";
import { useTheme } from "../theme";
import { useMagnet } from "../hooks";
import { PHOTO } from "../config";

const IDS = ["about", "why", "projects", "toolbox", "journey", "contact"] as const;
const KEYS: Record<(typeof IDS)[number], string> = { about: "nav_about", why: "nav_why", projects: "nav_projects", toolbox: "nav_toolbox", journey: "nav_journey", contact: "nav_contact" };
const NAMES: Record<string, string> = { en: "English", fa: "دری", ps: "پښتو" };

export default function Nav({ photoOk }: { photoOk: boolean }) {
  const { lang, t, setLang } = useLang();
  const { theme, toggle } = useTheme();
  const [active, setActive] = useState<string>("");
  const [menu, setMenu] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const m1 = useMagnet<HTMLButtonElement>();
  const m2 = useMagnet<HTMLButtonElement>();

  // scrollspy: the section crossing the middle of the viewport is the active one
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    IDS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const close = () => setLangOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setLangOpen(false);
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, []);

  return (
    <nav>
      <div className="nav-in">
        <a className="logo" href="#top" aria-label="Hamid Darwish">
          <i style={photoOk ? { background: `url(${PHOTO}) center/cover` } : undefined}>{photoOk ? "" : "HD"}</i><span>Hamid</span>
        </a>
        <div className={"links" + (menu ? " open" : "")} id="links">
          {IDS.map((id) => (
            <a key={id} href={"#" + id} className={active === id ? "active" : ""} onClick={() => setMenu(false)}>
              {active === id && <motion.span layoutId="navpill" className="pillbg" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              {t(KEYS[id])}
            </a>
          ))}
        </div>
        <div className="tools">
          <div className="lang-wrap">
            <button ref={m1} className="pill" aria-label="Language" aria-haspopup="listbox" aria-expanded={langOpen}
              onClick={(e) => { e.stopPropagation(); setLangOpen((o) => !o); }}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>
              <span>{LABEL[lang]}</span>
            </button>
            <ul className={"lang-menu" + (langOpen ? " open" : "")} role="listbox" aria-label="Language">
              {LANGS.map((l) => (
                <li key={l} role="option" tabIndex={0} lang={l} aria-selected={l === lang}
                  onClick={() => { setLangOpen(false); if (l !== lang) setLang(l, m1.current); }}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setLangOpen(false); if (l !== lang) setLang(l, m1.current); } }}>
                  {NAMES[l]}
                </li>
              ))}
            </ul>
          </div>
          <button ref={m2} className="pill" aria-label="Theme" onClick={() => toggle(m2.current)}>
            <span>{theme === "dark" ? "☾" : "☀"}</span>
          </button>
        </div>
        <button className="pill menu-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((o) => !o)}>☰</button>
      </div>
    </nav>
  );
}

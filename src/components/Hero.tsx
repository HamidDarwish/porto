import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { DATA, type Lang } from "../data";
import { useLang } from "../i18n";
import { finePointer, useMagnet, useTyping } from "../hooks";
import { Counter, Split } from "./ui";

const NAME = DATA.NAME as Record<Lang, string[]>;
const ROLES = DATA.ROLES as Record<Lang, string[]>;

function Gauge() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const first = setTimeout(() => setV(87), 700);
    const id = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : window.setInterval(() => setV(82 + Math.round(Math.random() * 11)), 3200);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  // number glides between values
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const from = shown, t0 = performance.now(); let raf = 0;
    const s = (n: number) => { const k = Math.min(1, (n - t0) / 1200); setShown(Math.round(from + (v - from) * k)); if (k < 1) raf = requestAnimationFrame(s); };
    raf = requestAnimationFrame(s);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);
  return (
    <div className="gauge">
      <svg viewBox="0 0 120 120"><circle className="g-bg" cx="60" cy="60" r="50" /><circle className="g-fg" cx="60" cy="60" r="50" style={{ strokeDashoffset: 314 * (1 - v / 100) }} /></svg>
      <div className="g-t"><b>{shown}</b><small>FLEET HEALTH</small></div>
    </div>
  );
}

export default function Hero() {
  const { lang, t } = useLang();
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const roles = ROLES[lang];
  const typed = useTyping(roles, !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const b1 = useMagnet<HTMLAnchorElement>();
  const b2 = useMagnet<HTMLAnchorElement>();

  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -80]);

  // pointer parallax for the phone/terminal/chips
  useEffect(() => {
    const el = hero.current!, st = stage.current!;
    const move = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      st.style.setProperty("--px", String(Math.max(-1.2, Math.min(1.2, ((e.clientX - (r.left + r.width / 2)) / innerWidth) * 2.4))));
      st.style.setProperty("--py", String(Math.max(-1.2, Math.min(1.2, ((e.clientY - (r.top + r.height / 2)) / innerHeight) * 2.4))));
    };
    const leave = () => { st.style.setProperty("--px", "0"); st.style.setProperty("--py", "0"); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  // letters of the English headline bounce away from the cursor
  useEffect(() => {
    const h = h1.current!;
    if (!finePointer() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let busy = false;
    const move = (e: PointerEvent) => {
      if (lang !== "en" || busy) return; busy = true;
      requestAnimationFrame(() => {
        busy = false;
        h.querySelectorAll<HTMLElement>(".ch").forEach((c) => {
          const r = c.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)), k = Math.max(0, 1 - d / 170);
          c.style.transform = k ? `translateY(${-k * 18}px) scale(${1 + k * 0.1})` : "";
        });
      });
    };
    const leave = () => h.querySelectorAll<HTMLElement>(".ch").forEach((c) => (c.style.transform = ""));
    h.addEventListener("pointermove", move); h.addEventListener("pointerleave", leave);
    return () => { h.removeEventListener("pointermove", move); h.removeEventListener("pointerleave", leave); };
  }, [lang]);

  return (
    <header className="hero" id="top" ref={hero}>
      <div className="wrap hero-grid">
        <div>
          <div className="hi rise d1"><span className="dot" /><span>{t("status")}</span></div>
          <h1 ref={h1} aria-label={t("hi") + " " + NAME[lang].join(" ")}>
            <span className="l"><Split text={t("hi")} base={0.15} /></span>
            <span className="l">
              <span><Split text={NAME[lang][0]} base={0.5} /></span>{" "}
              <span className="sur"><span><Split text={NAME[lang][1]} base={0.8} /></span>
                <svg viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M2 8 C 50 1, 110 12, 198 3" /></svg>
              </span>
            </span>
          </h1>
          <div className="role rise d3"><b>{typed}</b><span className="caret" /></div>
          <p className="lead rise d4">{t("lead")}</p>
          <div className="cta rise d5">
            <a ref={b1} className="btn primary" href="#projects"><span>{t("cta1")}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
            <a ref={b2} className="btn" href="#contact"><span>{t("cta2")}</span></a>
          </div>
          <div className="stats rise d5">
            <div className="stat"><Counter to={10} /><span>{t("st1")}</span></div>
            <div className="stat"><Counter to={3} /><span>{t("st2")}</span></div>
            <div className="stat"><Counter to={2023} from={1990} /><span>{t("st3")}</span></div>
          </div>
        </div>

        <motion.div className="stage-wrap" style={{ y }}>
          <div className="stage rise d4" ref={stage}>
            <div className="layer phone-l"><div className="floaty"><div className="phone" aria-hidden="true"><div className="screen"><div className="notch" />
              <div className="app-top"><span>Fleet</span><span className="live">LIVE</span></div>
              <Gauge />
              <div className="bars">{[55, 80, 45, 92, 65, 78, 50].map((h, i) => <i key={i} style={{ ["--h" as string]: h + "%", ["--i" as string]: i }} />)}</div>
              <div className="it"><i />Truck 12<span>OK</span></div>
              <div className="it warn"><i />Truck 07<span>SERVICE SOON</span></div>
              <div className="it"><i />Van 03<span>OK</span></div>
            </div></div></div></div>
            <div className="layer term-l"><div className="floaty b">
              <div className="term" aria-label="Quick facts">
                <div className="term-top"><i /><i /><i /><span>hamid.sh</span></div>
                <div className="term-body">
                  <div className="prompt">$ whoami</div>
                  <div className="row"><span className="k">{t("t_k1")}</span><span>{t("t_v1")}</span></div>
                  <div className="row"><span className="k">{t("t_k2")}</span><span>Flutter · Spring Boot</span></div>
                  <div className="row"><span className="k">{t("t_k3")}</span><span>دری · پښتو · English</span></div>
                </div>
              </div>
            </div></div>
            <div className="layer orb-l o1"><div className="floaty"><span className="orb"><i />Flutter</span></div></div>
            <div className="layer orb-l o2"><div className="floaty b"><span className="orb"><i />Spring Boot</span></div></div>
            <div className="layer orb-l o3"><div className="floaty"><span className="orb"><i />RTL ready</span></div></div>
          </div>
        </motion.div>
      </div>
      <div className="cue" aria-hidden="true"><i /><span>{t("scroll")}</span></div>
    </header>
  );
}

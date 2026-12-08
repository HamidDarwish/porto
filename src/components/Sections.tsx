import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { DATA, type Lang, type Project, type Step, type Tool } from "../data";
import { useLang } from "../i18n";
import { finePointer, useMagnet } from "../hooks";
import { PHOTO } from "../config";
import { BgWord, EASE, Eyebrow, H2, Reveal, ScrubText } from "./ui";

const P = DATA.P as Project[];
const TOOLS = DATA.TOOLS as Tool[];
const STEPS = DATA.STEPS as Step[];
const CATLBL = DATA.CATLBL as Record<Lang, Record<string, string>>;

const ICON: Record<string, string> = {
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  ai: '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.8 7.2l3 8.8M16.2 7.2l-3 8.8M8.2 6h7.6"/>',
  desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
};
const Icon = ({ k, size = 24 }: { k: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICON[k] }} />
);

/* ---------------- ticker ---------------- */
const NAMES = ["Flutter", "Dart", "Spring Boot", "Java", "Python", "Next.js", "FastAPI", "PostgreSQL", "MySQL", "Node.js", "JavaScript", "Machine Learning", "NLP", "MediaPipe", "Material 3"];
export function Ticker() {
  const { scrollY } = useScroll();
  // skew follows scroll speed (spring-smoothed velocity)
  const vel = useSpring(useMotionValue(0), { stiffness: 120, damping: 30 });
  useEffect(() => scrollY.on("change", () => vel.set(scrollY.getVelocity())), [scrollY, vel]);
  const skewX = useTransform(vel, [-3000, 3000], [16, -16], { clamp: true });
  const row = NAMES.map((n) => <span key={n}>{n}</span>);
  return (
    <div className="ticker" aria-hidden="true">
      <motion.div className="skew" style={{ skewX }}><div className="track">{row}{row}</div></motion.div>
    </div>
  );
}

/* ---------------- about ---------------- */
export function About({ photoOk, onPhoto }: { photoOk: boolean; onPhoto: (ok: boolean) => void }) {
  const { t } = useLang();
  const frame = useRef<HTMLDivElement>(null);
  const tx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ty = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const fine = finePointer();
  const f = (k: string) => ({ label: t("f" + k), value: t("f" + k + "v") });
  return (
    <section id="about">
      <Reveal><Eyebrow text={t("nav_about")} /><H2 text={t("about_h")} /></Reveal>
      <Reveal className="about">
        <div className="photo">
          <div className="halo" />
          <motion.div className="frame" ref={frame}
            initial={{ clipPath: "inset(35% 0 0 0 round 28px)" }} whileInView={{ clipPath: "inset(0% 0 0 0 round 28px)" }}
            viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            style={fine ? { rotateY: tx, rotateX: ty, transformPerspective: 800 } : undefined}
            onPointerMove={fine ? (e) => { const r = frame.current!.getBoundingClientRect(); tx.set(((e.clientX - r.left) / r.width - 0.5) * 14); ty.set(((e.clientY - r.top) / r.height - 0.5) * -12); } : undefined}
            onPointerLeave={fine ? () => { tx.set(0); ty.set(0); } : undefined}>
            <img id="me" alt="Hamid Darwish" src={PHOTO} hidden={!photoOk} onLoad={() => onPhoto(true)} onError={() => onPhoto(false)} />
            {!photoOk && <div className="ph"><b>HD</b></div>}
          </motion.div>
          {[["pb1", "ph1"], ["pb2", "ph2"]].map(([c, k], i) => (
            <motion.span key={c} className={"pbadge " + c} initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.3 + i * 0.2 }}>{t(k)}</motion.span>
          ))}
        </div>
        <div className="about-r">
          <ScrubText text={t("about_p1")} />
          <p>{t("about_p2")}</p>
          <div className="facts">
            {["1", "2", "3", "4"].map((k) => <div className="fact" key={k}><span>{f(k).label}</span><b>{f(k).value}</b></div>)}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- why ---------------- */
const WHY = [
  '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  '<rect x="7" y="2.5" width="10" height="13" rx="2.5"/><path d="M12 15.5V19M7 21.5h10M9.5 19h5"/>',
  '<path d="M4 12.5l5 5L20 6.5"/>',
  '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.8 7.2l3 8.8M16.2 7.2l-3 8.8M8.2 6h7.6"/>',
];
export function Why() {
  const { t } = useLang();
  return (
    <section id="why">
      <Reveal><Eyebrow text={t("nav_why")} /><H2 text={t("why_h")} /></Reveal>
      <motion.div className="why-grid" initial="h" whileInView="v" viewport={{ once: true, amount: 0.25 }}
        variants={{ h: {}, v: { transition: { staggerChildren: 0.12 } } }}>
        {WHY.map((svg, i) => (
          <motion.article className="why" key={i} whileHover={{ y: -8 }} style={{ transformOrigin: "50% 100%", transformPerspective: 900 }}
            variants={{ h: { y: 60, opacity: 0.25, rotateX: -14 }, v: { y: 0, opacity: 1, rotateX: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } } }}>
            <div className="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: svg }} /></div>
            <h3>{t(`w${i + 1}t`)}</h3><p>{t(`w${i + 1}d`)}</p>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}

/* ---------------- projects ---------------- */
function Card({ p }: { p: Project }) {
  const { lang } = useLang();
  const ref = useRef<HTMLElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 });
  const fine = finePointer();
  const move = (e: React.PointerEvent) => {
    const el = ref.current!, r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
    rx.set((y / r.height - 0.5) * -5); ry.set((x / r.width - 0.5) * 6);
  };
  return (
    <motion.article ref={ref} layout className={"card" + (p.wide ? " wide" : "")}
      initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.5, ease: EASE }}
      style={fine ? { rotateX: rx, rotateY: ry, transformPerspective: 900 } : undefined}
      onPointerMove={fine ? move : undefined} onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <div className="cat"><span>{CATLBL[lang][p.cats[0]]}</span><Icon k={p.cats[0]} size={22} /></div>
      <h3>{p.t[lang]}</h3>
      <p>{p.d[lang]}</p>
      <div className="tags">{p.tags.map((x) => <span className="tag" key={x}>{x}</span>)}</div>
    </motion.article>
  );
}

export function Projects() {
  const { t } = useLang();
  const [filter, setFilter] = useState("all");
  const list = P.filter((p) => filter === "all" || p.cats.includes(filter));
  return (
    <section id="projects">
      <BgWord word="WORK" />
      <Reveal className="head-row">
        <div><Eyebrow text={t("nav_projects")} /><H2 text={t("proj_h")} /></div>
        <div className="filters" role="group">
          {["all", "mobile", "web", "ai", "desktop"].map((k) => (
            <button key={k} className="chip" aria-pressed={k === filter} onClick={() => setFilter(k)}>{t(k)}</button>
          ))}
        </div>
      </Reveal>
      <motion.div className="grid" layout>
        <AnimatePresence mode="popLayout">
          {list.map((p) => <Card key={p.t.en} p={p} />)}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ---------------- band ---------------- */
export function Band() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const scale = useTransform(scrollYProgress, [0, 0.35], [0.92, 1], { clamp: true });
  const m = useMagnet<HTMLAnchorElement>();
  const txt = "OPEN TO INTERNSHIPS · FREELANCE · LET'S TALK · ";
  return (
    <section className="slim">
      <Reveal>
        <div className="band" ref={ref}>
          <motion.div className="mq" aria-hidden="true" style={{ x, animation: "none" }}><span>{txt}</span><span>{txt}</span></motion.div>
          <motion.div className="band-in" style={{ scale }}>
            <h2>{t("band_h")}</h2><p>{t("band_p")}</p>
            <a ref={m} className="btn" href="#contact"><span>{t("band_b")}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
          </motion.div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- toolbox ---------------- */
export function Toolbox() {
  const { lang, t } = useLang();
  return (
    <section id="toolbox">
      <BgWord word="STACK" />
      <Reveal><Eyebrow text={t("nav_toolbox")} /><H2 text={t("tool_h")} /></Reveal>
      <motion.div className="tools-grid" initial="h" whileInView="v" viewport={{ once: true, amount: 0.15 }} variants={{ h: {}, v: { transition: { staggerChildren: 0.1 } } }}>
        {TOOLS.map((b) => (
          <motion.div className="tbox" key={b.t.en} variants={{ h: { y: 40, opacity: 0.3 }, v: { y: 0, opacity: 1, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } } }}>
            <h3>{b.t[lang]}</h3>
            <div className="pills">{b.i.map((x, i) => <span key={x} style={{ ["--i" as string]: i }}>{x}</span>)}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ---------------- journey ---------------- */
function StepItem({ s }: { s: Step }) {
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -30% 0px" });
  return (
    <div ref={ref} className={"step" + (s.now ? " now" : "") + (on ? " on" : "")}>
      <small>{s.k[lang]}</small><h3>{s.h[lang]}</h3><p>{s.p[lang]}</p>
    </div>
  );
}
export function Journey() {
  const { t } = useLang();
  const line = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ["start 70%", "end 70%"] });
  return (
    <section id="journey">
      <Reveal><Eyebrow text={t("nav_journey")} /><H2 text={t("jo_h")} /></Reveal>
      <motion.div className="line" ref={line} style={{ ["--p" as string]: scrollYProgress }}
        initial={{ opacity: 0.35, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, ease: EASE }}>
        {STEPS.map((s) => <StepItem key={s.k.en + s.h.en} s={s} />)}
      </motion.div>
    </section>
  );
}

/* ---------------- contact ---------------- */
function CopyRow({ label, value, copy }: { label: string; value: string; copy?: string }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  const go = async () => {
    try { await navigator.clipboard.writeText(copy ?? value); } catch { /* clipboard blocked */ }
    setDone(true); setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className="crow"><span>{label}</span><b>{value}</b>
      {copy && <button className={"copy" + (done ? " done" : "")} onClick={go}>{done ? t("copied") : t("copy")}</button>}
    </div>
  );
}
export function Contact() {
  const { t } = useLang();
  return (
    <section id="contact">
      <BgWord word="HELLO" />
      <Reveal className="contact">
        <Eyebrow text={t("nav_contact")} /><H2 text={t("ct_h")} />
        <p className="lead">{t("ct_p")}</p>
        <div className="rows">
          <CopyRow label={t("c1")} value="hamiddarwish573@gmail.com" copy="hamiddarwish573@gmail.com" />
          <CopyRow label={t("c2")} value="+93 770 152 192" copy="+93770152192" />
          <CopyRow label={t("c3")} value={t("c3v")} />
        </div>
      </Reveal>
    </section>
  );
}

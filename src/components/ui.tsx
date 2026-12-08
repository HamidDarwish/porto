import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLang } from "../i18n";

export const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Fade and rise when scrolled into view. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0.35, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** Section heading: words rise one after another. */
export function H2({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <motion.h2 initial="h" whileInView="v" viewport={{ once: true, amount: 0.6 }}
      variants={{ h: {}, v: { transition: { staggerChildren: 0.07 } } }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <motion.span className="w" variants={{ h: { opacity: 0.5, y: "0.55em", rotate: 3 }, v: { opacity: 1, y: 0, rotate: 0 } }}
            transition={{ duration: 0.8, ease: EASE }}>{w}</motion.span>{i < words.length - 1 && " "}
        </Fragment>
      ))}
    </motion.h2>
  );
}

/** Small mono label. In English it scrambles into place when it appears. */
export function Eyebrow({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const { lang } = useLang();
  const reduce = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => setOut(text), [text]);
  useEffect(() => {
    if (!seen || lang !== "en" || reduce) return;
    const chars = "01<>/{}*#$"; const t0 = performance.now(); let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      let s = ""; for (let i = 0; i < text.length; i++) s += i < text.length * k || text[i] === " " ? text[i] : chars[Math.floor(Math.random() * chars.length)];
      setOut(k < 1 ? s : text);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, lang, reduce, text]);
  return <span className="eyebrow" ref={ref}>{out}</span>;
}

/** Hero headline pieces: letters in English, whole words in Dari and Pashto (joined Arabic letters must not be split). */
export function Split({ text, base }: { text: string; base: number }) {
  const { lang } = useLang();
  const chars = lang === "en";
  const words = text.split(" ");
  let n = 0;
  return (
    <>
      {words.map((w, wi) => (
        <Fragment key={lang + wi + w}>
          <span className="wd">
            {chars
              ? Array.from(w).map((c, ci) => <span className="ch" key={ci} style={{ animationDelay: `${base + n++ * 0.05}s` }}>{c}</span>)
              : <span className="ch" style={{ animationDelay: `${base + n++ * 0.14}s` }}>{w}</span>}
          </span>
          {wi < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

/** Paragraph whose words light up as you scroll past it. */
export function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const words = text.split(" ");
  return (
    <p ref={ref}>
      {words.map((w, i) => <ScrubWord key={i} w={w} i={i} n={words.length} p={scrollYProgress} last={i === words.length - 1} />)}
    </p>
  );
}
function ScrubWord({ w, i, n, p, last }: { w: string; i: number; n: number; p: MotionValue<number>; last: boolean }) {
  const a = (i / n) * 0.85;
  const o = useTransform(p, [a, Math.min(1, a + 0.15)], [0.25, 1]);
  return <><motion.span className="sw" style={{ opacity: o }}>{w}</motion.span>{!last && " "}</>;
}

export function Counter({ to, from = 0 }: { to: number; from?: number }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : from);
  useEffect(() => {
    if (!seen || reduce) return;
    const c = animate(from, to, { duration: 1.5, delay: 0.4, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [seen, reduce, from, to]);
  return <b ref={ref}>{v}</b>;
}

/** Huge outlined word that drifts sideways as the section scrolls. */
export function BgWord({ word }: { word: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], [-350, 450]);
  return <motion.div ref={ref} className="bgword" aria-hidden="true" style={{ x }}>{word}</motion.div>;
}

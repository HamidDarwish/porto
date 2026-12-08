import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { DATA, type Lang } from "../data";
import { useLang } from "../i18n";
import { finePointer } from "../hooks";
import { EASE } from "./ui";

const NAME = DATA.NAME as Record<Lang, string[]>;

/** Scroll progress bar at the very top. */
export function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.4 });
  return <motion.div id="bar" style={{ scaleX }} />;
}

/** Soft light that follows the pointer, plus a ring that grows over interactive things. */
export function Cursor() {
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer()) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tx = 0, ty = 0, rx = 0, ry = 0, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const g = glow.current!; g.style.opacity = "1"; g.style.transform = `translate(${tx}px,${ty}px)`;
      ring.current?.classList.add("on");
    };
    const leave = () => { glow.current!.style.opacity = "0"; ring.current?.classList.remove("on"); };
    const over = (e: PointerEvent) => ring.current?.classList.toggle("big", !!(e.target as HTMLElement).closest?.("a,button,.card,.pills span"));
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerover", over);
    if (!reduce) {
      const loop = () => { rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2; if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px)`; raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); document.removeEventListener("pointerover", over); };
  }, []);
  return <><div id="glow" ref={glow} /><div className="ring" ref={ring} /></>;
}

/** Floating "Let's talk" button, visible only between the hero and the contact section. */
export function Fab() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    setShow(y > 700 && y < max - 500);
  });
  return (
    <a className={"fab" + (show ? " show" : "")} id="fab" href="#contact">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
      <span>{t("fab")}</span>
    </a>
  );
}

/** Giant signature that fills with colour as it scrolls into view. */
export function Sign() {
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 98%", "start 40%"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const v = useTransform(p, (x) => Math.max(0, Math.min(1, x)));
  return <motion.div className="sign" id="sign" ref={ref} aria-hidden="true" style={{ ["--p" as string]: v }}>{NAME[lang].join(" ")}</motion.div>;
}

export function Footer() {
  const { t } = useLang();
  return <footer><span>{t("foot1")}</span><span>{t("foot2")}</span></footer>;
}

export { EASE };

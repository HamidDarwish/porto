import { useEffect, useRef, useState } from "react";

export const finePointer = () => typeof matchMedia !== "undefined" && matchMedia("(pointer:fine)").matches;

/** Magnetic hover: element leans toward the cursor. */
export function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    const leave = () => { el.style.transform = ""; };
    el.classList.add("magnet");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return ref;
}

/** Cycles through strings with a typing effect. */
export function useTyping(words: string[], enabled = true) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    setText(words[0]);
    if (!enabled) return;
    let ri = 0, ci = words[0].length, del = true, id: number;
    const tick = () => {
      const w = words[ri];
      if (!del) {
        ci++; setText(w.slice(0, ci));
        if (ci >= w.length) { del = true; id = window.setTimeout(tick, 1700); return; }
        id = window.setTimeout(tick, 70);
      } else {
        ci--; setText(w.slice(0, ci));
        if (ci <= 0) { del = false; ri = (ri + 1) % words.length; id = window.setTimeout(tick, 300); return; }
        id = window.setTimeout(tick, 35);
      }
    };
    id = window.setTimeout(tick, 2200);
    return () => clearTimeout(id);
  }, [words, enabled]);
  return text;
}

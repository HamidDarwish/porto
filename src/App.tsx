import { useEffect, useState } from "react";
import Lenis from "lenis";
import Galaxy from "./components/Galaxy";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import { About, Band, Contact, Journey, Projects, Ticker, Toolbox, Why } from "./components/Sections";
import { Cursor, Fab, Footer, Progress, Sign } from "./components/Chrome";

export default function App() {
  const [photoOk, setPhotoOk] = useState(false);

  // buttery smooth wheel/touch scrolling; in-page links glide through Lenis too
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -64 } });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  return (
    <>
      <Galaxy />
      <Progress />
      <Cursor />
      <Nav photoOk={photoOk} />
      <Hero />
      <Ticker />
      <main className="wrap">
        <About photoOk={photoOk} onPhoto={setPhotoOk} />
        <Why />
        <Projects />
        <Band />
        <Toolbox />
        <Journey />
        <Contact />
      </main>
      <Fab />
      <div className="wrap"><Sign /></div>
      <div className="wrap"><Footer /></div>
    </>
  );
}

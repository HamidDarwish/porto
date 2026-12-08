import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "../theme";

const VERT = /* glsl */ `
uniform float uTime,uPulse,uSize,uAspect,uVel;uniform vec2 uMouse;attribute float aSeed;varying float vSeed,vGlow;
void main(){
  vec3 p=position;float rr=length(p.xz);float a=uTime*(.14/(rr*.22+1.));float c=cos(a),s=sin(a);
  p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);
  p.y+=sin(uTime*.7+aSeed*40.)*.08;
  float ring=exp(-pow((rr-uPulse*15.)*.8,2.))*step(.001,uPulse)*(1.-uPulse);p.y+=ring*1.6;
  vec4 mv=modelViewMatrix*vec4(p,1.);vec4 clip=projectionMatrix*mv;
  vec2 ndc=clip.xy/clip.w;vec2 d=ndc-uMouse;d.x*=uAspect;float push=smoothstep(.38,0.,length(d));
  clip.xy+=normalize(d+vec2(1e-4))*push*.14*clip.w;
  vGlow=push+ring;vSeed=aSeed;gl_Position=clip;
  gl_PointSize=uSize*(.5+aSeed*.9)*(1.+ring*2.+push*1.3+uVel*1.6)/-mv.z;
}`;
const FRAG = /* glsl */ `
uniform vec3 uA,uB;uniform float uAlpha;varying float vSeed,vGlow;
void main(){
  float d=length(gl_PointCoord-.5);if(d>.5)discard;float al=smoothstep(.5,0.,d);
  vec3 c=mix(uA,uB,step(.86,vSeed));c=mix(c,vec3(1.),clamp(vGlow,0.,1.)*.35);
  gl_FragColor=vec4(c,al*uAlpha*(.55+vGlow*.7));
}`;

/** Fixed WebGL spiral galaxy behind the page. Reacts to pointer, clicks, scroll position and scroll speed. */
export default function Galaxy() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const apply = useRef<() => void>(() => {});
  const { theme } = useTheme();

  useEffect(() => { apply.current(); }, [theme]);

  useEffect(() => {
    const cv = canvas.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch { return; }

    const pr = Math.min(devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    const group = new THREE.Group();
    scene.add(group);

    const N = innerWidth < 700 ? 2400 : 4600;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const arm = i % 3, r = Math.pow(Math.random(), 0.62) * 9.5 + 0.25;
      const ang = r * 0.55 + arm * 2.0944 + ((Math.random() - 0.5) * 0.9) / (r * 0.18 + 0.5);
      const sp = (Math.random() - 0.5) * (0.22 + r * 0.1);
      pos[i * 3] = Math.cos(ang) * r + sp;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (0.5 + (r < 2 ? 1.2 : 0));
      pos[i * 3 + 2] = Math.sin(ang) * r + sp;
      seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const U = {
      uTime: { value: 0 }, uPulse: { value: 0 }, uSize: { value: 36 * pr }, uAlpha: { value: 0.85 },
      uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uVel: { value: 0 },
      uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() },
    };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: VERT, fragmentShader: FRAG });
    group.add(new THREE.Points(geo, mat));

    apply.current = () => {
      const cs = getComputedStyle(document.documentElement);
      const dark = document.documentElement.getAttribute("data-theme") !== "light";
      U.uA.value.set(cs.getPropertyValue("--accent").trim());
      U.uB.value.set(cs.getPropertyValue("--saffron").trim());
      mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      U.uAlpha.value = dark ? 0.85 : 0.55;
      mat.needsUpdate = true;
    };
    apply.current();

    const resize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); U.uAspect.value = w / h;
      if (reduce) draw(0);
    };

    let mx = 9, my = 9, tmx = 9, tmy = 9, pulseT = -1, tt = 0, vs = 0, prog = 0;
    const st = { x: innerWidth > 900 ? 2.3 : 0, z: 9.5, ry: 0, rx: -0.5 };
    let last = performance.now(), lastSY = scrollY, raf = 0;

    const onMove = (e: PointerEvent) => { tmx = (e.clientX / innerWidth) * 2 - 1; tmy = -((e.clientY / innerHeight) * 2 - 1); };
    const onLeave = () => { tmx = tmy = 9; };
    const onDown = (e: PointerEvent) => { if (reduce || (e.target as HTMLElement).closest("a,button,.card,.fab,.crow")) return; pulseT = 0; };
    const onProg = () => { const m = document.documentElement.scrollHeight - innerHeight; prog = m > 0 ? Math.min(1, scrollY / m) : 0; };

    function draw(dt: number) {
      tt += dt; U.uTime.value = tt;
      mx += (tmx - mx) * 0.12; my += (tmy - my) * 0.12; U.uMouse.value.set(mx, my);
      if (pulseT >= 0) { pulseT += dt / 1.6; if (pulseT >= 1) { pulseT = -1; U.uPulse.value = 0; } else U.uPulse.value = pulseT; }
      const wide = innerWidth > 900;
      const tx = (wide ? 2.3 : 0) + (wide ? -4.4 * Math.sin(prog * Math.PI) : 0);
      const tz = 9.5 - 5.2 * prog, tryy = prog * 3.4, trx = -0.5 + prog * 0.4;
      st.x += (tx - st.x) * 0.06; st.z += (tz - st.z) * 0.06; st.ry += (tryy - st.ry) * 0.06; st.rx += (trx - st.rx) * 0.06;
      const sv = (scrollY - lastSY) / Math.max(dt, 0.001) / 3000; lastSY = scrollY; vs += (sv - vs) * 0.1;
      U.uVel.value = Math.min(1, Math.abs(vs));
      cam.position.set(0, 1.4, st.z); cam.lookAt(0, 0, 0);
      group.position.x = st.x; group.rotation.set(st.rx, st.ry, vs * 0.05);
      renderer.render(scene, cam);
    }

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerdown", onDown);
    addEventListener("scroll", onProg, { passive: true });
    onProg();

    if (reduce) {
      draw(0);
      addEventListener("scroll", () => draw(0), { passive: true });
    } else {
      const loop = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerdown", onDown);
      removeEventListener("scroll", onProg);
      geo.dispose(); mat.dispose(); renderer.dispose();
    };
  }, []);

  return <canvas id="gl" ref={canvas} aria-hidden="true" />;
}

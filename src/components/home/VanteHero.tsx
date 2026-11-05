"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { ArrowDown } from "lucide-react";

const R2 = "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/";
const WORK: [string, string][] = [
  ["Roadster 3D", "designs/roadster-3d-car-landing.mp4"],
  ["Living Portrait", "aaaf/living-portrait-hero.mp4"],
  ["Particle Self", "aaaf/oraciteslArea.mp4"],
  ["Robot Jellyfish", "aaaf/medusa-jellyfish-hero.mp4"],
  ["Ink Reveal", "designs/ink-reveal-hover.mp4"],
  ["Space Voyage", "designs/space-voyage-video.mp4"],
  ["Helion Dispatch", "designs/helion-dispatch-landing.mp4"],
  ["Honey Bee", "designs/honey-bee-melli-landing.mp4"],
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export function VanteHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const scrollPromptRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!canvas || !track || !stage) return;

    /* ---------- renderer ---------- */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    /* ---------- ribbon path ---------- */
    let path: THREE.CatmullRomCurve3;
    let PATH_L = 1;
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    const PH0 = -1.5;
    const PH1 = Math.PI * 2 + 1.35;

    function buildPath() {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        const ph = mix(PH0, PH1, t);
        const cs = Math.cos(ph);
        const u = 2 * t - 1;
        // shallow arc close to camera, then long runs far behind it
        const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
        const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
        pts.push(
          new THREE.Vector3(
            edge * Math.sin(ph) * depth * 0.561,
            0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
            -depth
          )
        );
      }
      path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      path.arcLengthDivisions = 1500;
      PATH_L = path.getLength();
      pathP.length = 0;
      pathT.length = 0;
      for (let i = 0; i <= SAMPLES; i++) {
        const u = i / SAMPLES;
        pathP.push(path.getPointAt(u));
        pathT.push(path.getTangentAt(u));
      }
    }

    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    /* ---------- cards ---------- */
    const CARD_W = 2.1;
    const CARD_H = 1.32;
    const GAP = 0.03;
    const STEP = CARD_W + GAP;
    const NX = 28;
    const NY = 3;

    const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
    const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.94, .92, .86),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.12),a);
}`;

    interface GridSlot {
      x: number;
      y: number;
      w: number;
      h: number;
      vw: number;
      vh: number;
      c: number;
      r: number;
    }

    interface CardItem {
      i: number;
      title: string;
      v: HTMLVideoElement;
      tex: THREE.VideoTexture;
      geo: THREE.PlaneGeometry;
      mat: THREE.ShaderMaterial;
      mesh: THREE.Mesh;
      rect: GridSlot | null;
    }

    const cards: CardItem[] = WORK.map(([title, src], i) => {
      const v = document.createElement("video");
      Object.assign(v, {
        crossOrigin: "anonymous",
        muted: true,
        loop: true,
        playsInline: true,
        preload: "metadata",
        src: R2 + src,
      });
      v.setAttribute("playsinline", "");
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;

      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.018 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const c: CardItem = { i, title, v, tex, geo, mat, mesh, rect: null };
      v.addEventListener("loadeddata", () => {
        const va = v.videoWidth / v.videoHeight;
        const ca = CARD_W / CARD_H;
        mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
        mat.uniforms.ready.value = 1;
      });
      return c;
    });

    /* ---------- layout ---------- */
    const GZ = 8;
    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 3;
    let rows = 2;
    let tanH = 0.3153;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      cols = asp < 0.9 ? 2 : 3;
      rows = asp < 0.9 ? 3 : 2;
    }

    window.addEventListener("resize", resize);
    resize();
    buildPath();

    function grid(i: number): GridSlot {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (cols === 3 ? 0.74 : 0.88);
      const gap = gw * 0.017;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / (CARD_W / CARD_H);
      const gh = ch * rows + gap * 1.6 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    }

    /* ---------- scroll ---------- */
    let target = 0;
    let p = 0;
    let ticking = false;

    const readScroll = () => {
      if (!track) return;
      const totalScrollable = track.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      const rect = track.getBoundingClientRect();
      const currentScroll = -rect.top;
      target = clamp(currentScroll / totalScrollable);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(readScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    readScroll();

    /* ---------- pose ---------- */
    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    function poseRibbon(c: CardItem, head: number) {
      const pos = c.geo.attributes.position;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    }

    function poseGrid(c: CardItem, q: number) {
      const g = grid(c.i);
      const pos = c.geo.attributes.position;
      const dx = (g.c - (cols - 1) / 2) * 1.2 + (cols === 3 && g.c === 1 ? 0 : 0);
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q);
      const oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
      const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    }

    const RIB_A = 0.05;
    const RIB_B = 0.65;

    function render() {
      const pp = p;

      // PROPER SCREEN: Headline starts centered, fully legible, and glides outward on scroll
      const sweep = span(pp, 0, 0.55);
      const run1 = mix(0, 65, sweep);
      const run2 = mix(0, -65, sweep);
      const textOpacity = 1 - span(pp, 0.32, 0.54);

      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${run1}vw, 0, 0)`;
        l1Ref.current.style.opacity = `${textOpacity}`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `translate3d(${run2}vw, 0, 0)`;
        l2Ref.current.style.opacity = `${textOpacity}`;
      }

      const capOpacity = 1 - span(pp, 0.15, 0.42);
      if (capRef.current) {
        capRef.current.style.opacity = `${capOpacity}`;
      }

      if (scrollPromptRef.current) {
        const promptOpacity = 1 - span(pp, 0, 0.08);
        scrollPromptRef.current.style.opacity = `${promptOpacity}`;
      }

      const intro = 1 - span(pp, 0, 0.06);
      if (crossRef.current) crossRef.current.style.opacity = `${intro}`;
      if (glowRef.current) glowRef.current.style.opacity = `${intro}`;

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
        ruleRef.current.style.top = "50%";
      }

      // 3D Ribbon positioning: starts visible in the depth, then rushes forward and lands in grid
      const pr = span(pp, RIB_A, RIB_B);
      const initialHead = CARD_W * 3.8;
      const totalHead = PATH_L + cards.length * STEP;
      const head = mix(initialHead, totalHead, pr);

      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > 0.1;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < cols * rows) {
          // each card flies to its slot the moment it leaves the rail
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / totalHead);
          const q = out(span(pp, st, st + 0.13));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }

      renderer.render(scene, camera);
    }

    /* ---------- hover ---------- */
    const nameEl = nameRef.current;
    const handlePointerMove = (e: PointerEvent) => {
      let hit: CardItem | null = null;
      if (p > 0.86) {
        const nx = e.clientX / W - 0.5;
        const ny = 0.5 - e.clientY / H;
        for (const c of cards) {
          const g = c.rect;
          if (!g) continue;
          const x = nx * g.vw;
          const y = ny * g.vh;
          if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
            hit = c;
          }
        }
      }
      if (nameEl) {
        nameEl.style.opacity = hit ? "1" : "0";
        if (hit) {
          nameEl.textContent = hit.title;
          nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
        }
      }
    };

    stage.addEventListener("pointermove", handlePointerMove);

    /* ---------- loop & offscreen observer ---------- */
    let animId: number = 0;
    let isIntersecting = true;

    function loop() {
      if (!isIntersecting) return;

      // Snappy, responsive lerp tracking scroll without lag
      p += (target - p) * 0.22;
      if (Math.abs(target - p) < 0.0001) p = target;

      for (const c of cards) {
        if (c.mesh.visible && c.v.paused) {
          c.v.play().catch(() => {});
        } else if (!c.mesh.visible && !c.v.paused) {
          c.v.pause();
        }
      }

      render();
      animId = requestAnimationFrame(loop);
    }

    // IntersectionObserver: automatically pauses videos and RAF loop when user scrolls past hero
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersecting = entry.isIntersecting;
        if (!isIntersecting) {
          cards.forEach((c) => {
            if (!c.v.paused) c.v.pause();
          });
          cancelAnimationFrame(animId);
        } else {
          cancelAnimationFrame(animId);
          animId = requestAnimationFrame(loop);
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(track);
    animId = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      stage.removeEventListener("pointermove", handlePointerMove);
      cards.forEach((c) => {
        c.v.pause();
        c.v.src = "";
        c.v.load();
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  const scrollToCollection = () => {
    const el = document.getElementById("collection");
    if (el) {
      if (typeof window !== "undefined" && (window as unknown as { __lenis?: { scrollTo: (target: HTMLElement, opts: object) => void } }).__lenis) {
        (window as unknown as { __lenis: { scrollTo: (target: HTMLElement, opts: object) => void } }).__lenis.scrollTo(el, { offset: -65 });
      } else {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const scrollDownAQuarter = () => {
    if (typeof window !== "undefined" && (window as unknown as { __lenis?: { scrollTo: (target: number) => void } }).__lenis) {
      (window as unknown as { __lenis: { scrollTo: (target: number) => void } }).__lenis.scrollTo(window.scrollY + window.innerHeight * 1.5);
    } else {
      window.scrollBy({ top: window.innerHeight * 1.5, behavior: "smooth" });
    }
  };

  return (
    <div id="hero-track" ref={trackRef} className="vante-track">
      <div ref={stageRef} className="vante-stage" id="stage">
        {/* Main Centered Headline */}
        <h1 aria-label="Craft in motion">
          <div ref={l1Ref} className="hl" id="l1" aria-hidden="true">
            <span>CRAFT IN</span>
          </div>
          <div ref={l2Ref} className="hl" id="l2" aria-hidden="true">
            <span>MOTION</span>
          </div>
        </h1>

        {/* Center Pill Caption */}
        <div ref={capRef} id="cap">
          Aesthetic Reflections • Sculptural Acrylic Mirrors
        </div>

        {/* Subtle Ambient Background Elements */}
        <div ref={glowRef} id="glow" />
        <div ref={crossRef} id="cross">
          <i>+</i>
        </div>
        <div ref={ruleRef} id="rule" />

        {/* 3D WebGL Canvas */}
        <canvas ref={canvasRef} id="gl" />

        {/* Scroll Call to Action Indicator */}
        <div
          ref={scrollPromptRef}
          onClick={scrollDownAQuarter}
          className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer z-20 group transition-all"
        >
          <span className="text-[10px] font-mono tracking-widest uppercase text-[#736e4e] group-hover:text-[#660707] transition-colors">
            SCROLL TO EXPLORE 3D RIBBON
          </span>
          <div className="w-5 h-8 rounded-full border border-[#736e4e]/40 group-hover:border-[#660707] flex items-start justify-center p-1 transition-colors">
            <div className="w-1 h-2 bg-[#660707] rounded-full animate-bounce" />
          </div>
        </div>

        {/* Clean Editorial Footer */}
        <footer className="vante-bot">
          <p>
            Concepts, explorations and sculptural interface experiments handcrafted in India.
          </p>
          <div className="mid">
            VISUALS<s>/</s>SCULPTURES<s>/</s>REFLECTIONS<s>/</s>STUDIO
          </div>
          <div className="r" onClick={scrollToCollection} style={{ cursor: "pointer" }}>
            VIEW COLLECTION
          </div>
        </footer>

        {/* Floating Tooltip */}
        <div ref={nameRef} id="name" />
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ArrowRight } from "lucide-react";
import { HERO_FRAME_COUNT, HERO_LIFESTYLE_IMAGES, sizedImageUrl } from "@/lib/heroImages";
import "./hero.css";

gsap.registerPlugin(CustomEase);
if (!CustomEase.get("hop")) CustomEase.create("hop", "0.9, 0, 0.1, 1");
if (!CustomEase.get("exit")) CustomEase.create("exit", "0.76, 0, 0.24, 1");

const ROTATING_WORDS = ["ART", "REFLECTION", "STYLE", "IDENTITY", "SPACES", "EXPRESSION"];
const FRAME_COUNT = ROTATING_WORDS.length;
const HERO_IMAGE = "/images/hero-bg.jpg";

/* Master timeline (seconds). Everything before LAND_AT runs from position 0.
   0 .. LAND_AT      counter, rotating word, image cycle and the card's travel along bottom edge finish together
   LAND_AT .. +HOLD  the card holds in the bottom-right corner over the counter
   PANEL_AT          the preloader panel slides up and out (0.8s)
   EXPAND_AT         the card expands to full screen (1.0s), 0.45s into the panel exit
   TEXT_AT           after the expansion: hero text and footer fade in (0.7s), then scrolling unlocks */
const INTRO_DELAY = 0.05;
const LAND_AT = 0.85; // counter hits 100 quickly
const HOLD = 0.08;
const PANEL_AT = LAND_AT + HOLD;
const PANEL_DURATION = 0.35;
const EXPAND_AT = PANEL_AT + 0.18;
const EXPAND_DURATION = 0.45;
const TEXT_AT = EXPAND_AT + EXPAND_DURATION;
const TEXT_DURATION = 0.35;
const FORCE_FINISH_MS = 4000;

const FONT_TIMEOUT_MS = 1000;
const IMAGE_TIMEOUT_MS = 1000;
const INTRO_LOCK_CLASS = "hero-intro-running";
const INTRO_SESSION_KEY = "juztmirrors_hero_intro_done";

/** Set once the intro has completed, so navigation/reloads in the same session skip the blocking preloader. */
let introPlayed = false;

type Nodes = {
  hero: HTMLElement;
  preloader: HTMLElement;
  counter: HTMLElement;
  word: HTMLElement;
  travel: HTMLElement;
  frames: HTMLElement[];
  titles: HTMLElement[];
  scrim: HTMLElement;
  footer: HTMLElement;
  nav: HTMLElement | null;
};

function readNodes(root: HTMLElement): Nodes | null {
  const q = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const hero = q(".hero");
  const preloader = q(".preloader");
  const counter = q(".preloader-counter");
  const word = q(".rotating-word");
  const travel = q(".hero-header-img");
  const scrim = q(".hero-scrim");
  const footer = q(".hero-footer");
  if (!hero || !preloader || !counter || !word || !travel || !scrim || !footer) return null;
  return {
    hero,
    preloader,
    counter,
    word,
    travel,
    frames: Array.from(travel.querySelectorAll<HTMLElement>(".hero-bg-frame")),
    titles: Array.from(hero.querySelectorAll<HTMLElement>(".hero-header-row h1")),
    scrim,
    footer,
    nav: document.querySelector<HTMLElement>("[data-hero-nav]"),
  };
}

/** Shows exactly one frame in the stack, by index. Opacity only, no URL swaps. */
function showFrame(frames: HTMLElement[], index: number) {
  frames.forEach((frame, i) => {
    frame.style.opacity = i === index ? "1" : "0";
  });
}

/** Resolves when fonts are ready, or after a timeout, so a slow font never traps the preloader. */
function waitForFonts(): Promise<void> {
  const ready = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
  return Promise.race([ready, new Promise<void>((r) => setTimeout(r, FONT_TIMEOUT_MS))]);
}

/** Loads and decodes every URL. A failed image counts as done, and the whole wait is capped by a timeout. */
function preloadImages(urls: string[]): Promise<void> {
  const loads = Array.from(new Set(urls)).map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        const done = () => resolve();
        img.onload = () => {
          if (typeof img.decode === "function") img.decode().then(done, done);
          else done();
        };
        img.onerror = done;
        img.src = src;
      })
  );
  return Promise.race([
    Promise.all(loads).then(() => undefined),
    new Promise<void>((r) => setTimeout(r, IMAGE_TIMEOUT_MS)),
  ]);
}

/** Settled state: image is the fullscreen background, footer and nav visible, scrim on. No motion. */
function settle(n: Nodes) {
  n.preloader.style.display = "none";
  n.hero.classList.add("is-settled", "is-expanded");
  showFrame(n.frames, FRAME_COUNT - 1);
  n.word.textContent = ROTATING_WORDS[FRAME_COUNT - 1];
  gsap.set(n.titles, { opacity: 1 });
  gsap.set(n.scrim, { opacity: 1 });
  gsap.set(n.footer, { opacity: 1, y: 0 });
  if (n.nav) gsap.set(n.nav, { yPercent: 0 });
}

/** Keeps the hero's top padding equal to the real height of the fixed header. */
function syncNavHeight(n: Nodes) {
  if (!n.nav) return;
  n.hero.style.setProperty("--hero-nav-h", `${n.nav.getBoundingClientRect().height}px`);
}

function buildFrames(images: string[]): string[] {
  const pool = images.length ? images : HERO_LIFESTYLE_IMAGES;
  const nonHeroPool = pool.filter((src) => !src.includes("hero-convex-mirror.jpg"));
  const cleanPool = nonHeroPool.length ? nonHeroPool : pool;

  const result: string[] = [];
  for (let i = 0; i < FRAME_COUNT - 1; i++) {
    result.push(sizedImageUrl(cleanPool[i % cleanPool.length]));
  }
  // The last frame is always the hero image
  result.push(sizedImageUrl(HERO_IMAGE));
  return result;
}

export function Hero({ images }: { images: string[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const introMode = useRef<"run" | "skip" | null>(null);
  const frames = useMemo(() => buildFrames(images), [images]);

  // Runs before paint: decides between the intro and the settled state, and sets the start positions.
  useLayoutEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;
    const n = readNodes(root);
    if (!n) return;

    syncNavHeight(n);
    const onResize = () => syncNavHeight(n);
    window.addEventListener("resize", onResize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seenThisSession = false;
    try {
      seenThisSession = sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      seenThisSession = false;
    }
    if (introPlayed || seenThisSession || reduced) {
      introMode.current = "skip";
      settle(n);
      return () => window.removeEventListener("resize", onResize);
    }

    // Only keep scroll at top while the full-screen intro is about to run.
    window.scrollTo(0, 0);

    introMode.current = "run";
    gsap.set(n.titles, { opacity: 0 });
    gsap.set(n.footer, { opacity: 0, y: 20 });
    if (n.nav) gsap.set(n.nav, { yPercent: -110 });
    // Park the card just off the left edge (right edge at 0) until build() runs
    const initialWidth = 0.2 * window.innerWidth;
    gsap.set(n.travel, { x: -initialWidth, y: 0 });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Runs once fonts and images are ready. One master timeline drives the whole intro.
  // Mount-only on purpose: a re-run would revert the settled page's inline styles.
  useEffect(() => {
    if (introMode.current !== "run") return;
    const root = wrapperRef.current;
    if (!root) return;
    const n = readNodes(root);
    if (!n) return;

    document.documentElement.classList.add(INTRO_LOCK_CLASS);

    let cancelled = false;
    let finished = false;
    let tl: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {}, root);

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      introPlayed = true;
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // Storage disabled; memory flag still prevents replay during SPA navigation.
      }
      // Hand the image over to normal flow: clear the intro's inline geometry, then settle with CSS.
      gsap.set(n.travel, { clearProps: "position,top,left,bottom,right,width,height,zIndex,borderRadius,transform" });
      if (n.nav) gsap.set(n.nav, { clearProps: "transform" });
      settle(n);
      document.documentElement.classList.remove(INTRO_LOCK_CLASS);
    };

    const skipNow = () => {
      tl?.kill();
      finishIntro();
    };
    n.preloader.addEventListener("click", skipNow, { once: true });

    const build = () => {
      const img = n.travel;

      // Ensure frame 0 and word 0 are active at start
      showFrame(n.frames, 0);
      n.word.textContent = ROTATING_WORDS[0];

      const vw = window.innerWidth / 100;
      const offsetRight = 2.3 * vw;
      const cardWidth = 20 * vw;

      // Starts just off the left edge (right edge at x = 0)
      const startX = -cardWidth;
      // Stops in bottom-right corner 2.3vw from right edge
      const endX = window.innerWidth - offsetRight - cardWidth;

      const counterObj = { value: 0 };
      const stepObj = { value: 0 };
      let lastCount = -1;
      let lastStep = -1;

      const setStep = (val: number) => {
        const step = Math.min(FRAME_COUNT - 1, Math.floor(val));
        if (step !== lastStep) {
          lastStep = step;
          showFrame(n.frames, step);
          n.word.textContent = ROTATING_WORDS[step];
        }
      };

      setStep(0);

      tl = gsap.timeline({ delay: INTRO_DELAY, onComplete: finishIntro });
      tl
        // 0 to LAND_AT: counter smoothly updates from 0 to 100
        .to(
          counterObj,
          {
            value: 100,
            duration: LAND_AT,
            ease: "none",
            onUpdate: () => {
              const v = Math.round(counterObj.value);
              if (v !== lastCount) {
                lastCount = v;
                n.counter.textContent = String(v); // no leading zeros: 21, 43, 80, 100
              }
            },
          },
          0
        )
        // Image & changing word step together in lockstep (5 swaps over LAND_AT)
        .to(
          stepObj,
          {
            value: FRAME_COUNT - 0.001,
            duration: LAND_AT,
            ease: "none",
            onUpdate: () => setStep(stepObj.value),
          },
          0
        )
        // Moves strictly along the bottom edge (bottom 2.3vw) from just off left edge to bottom-right corner
        .fromTo(
          img,
          { x: startX, y: 0 },
          { x: endX, y: 0, duration: LAND_AT, ease: "power1.inOut" },
          0
        )

        // LAND_AT: stops in bottom-right corner 2.3vw from right edge, on top of the counter (z-index 1002).
        .call(
          () => {
            const rect = img.getBoundingClientRect();
            gsap.set(img, {
              x: 0,
              y: 0,
              position: "fixed",
              top: rect.top,
              left: rect.left,
              bottom: "auto",
              right: "auto",
              width: rect.width,
              height: rect.height,
              zIndex: 1002, // card z-index strictly above the counter (1000)
              borderRadius: 0,
            });
          },
          undefined,
          LAND_AT
        )

        // PANEL_AT: the whole preloader panel (title, counter, copy) slides up and out, revealing the page.
        .to(n.preloader, { yPercent: -100, duration: PANEL_DURATION, ease: "exit" }, PANEL_AT)

        // EXPAND_AT: the card grows from the bottom-right to the full screen and becomes the hero background.
        .to(
          img,
          {
            top: 0,
            left: 0,
            width: () => window.innerWidth,
            height: () => window.innerHeight,
            borderRadius: 0,
            duration: EXPAND_DURATION,
            ease: "exit",
            immediateRender: false,
          },
          EXPAND_AT
        )
        .to(n.scrim, { opacity: 1, duration: EXPAND_DURATION, ease: "power2.out" }, EXPAND_AT)
        .call(() => n.hero.classList.add("is-expanded"), undefined, EXPAND_AT)

        // TEXT_AT: only after the expansion finishes, the hero text, footer and nav fade in together.
        .to(n.titles, { opacity: 1, duration: TEXT_DURATION, ease: "power2.out" }, TEXT_AT)
        .to(n.footer, { opacity: 1, y: 0, duration: TEXT_DURATION, ease: "power2.out" }, TEXT_AT);

      if (n.nav) tl.to(n.nav, { yPercent: 0, duration: TEXT_DURATION, ease: "power2.out" }, TEXT_AT);
    };

    const forceTimer = window.setTimeout(() => {
      if (finished) return;
      if (tl) tl.progress(1);
      else finishIntro();
    }, FORCE_FINISH_MS);

    Promise.all([waitForFonts(), preloadImages(frames)])
      .then(() => {
        if (cancelled) return;
        ctx.add(build);
      })
      .catch(() => {
        if (!cancelled) finishIntro();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(forceTimer);
      n.preloader.removeEventListener("click", skipNow);
      tl?.kill();
      ctx.revert();
      document.documentElement.classList.remove(INTRO_LOCK_CLASS);
    };
  }, []); // Intentionally mount-only: frames are captured at mount, see the note above.

  return (
    <div ref={wrapperRef} className="hero-intro">
      {/* Preloader: decorative, hidden from assistive tech */}
      <div className="preloader" aria-hidden="true">
        <div className="preloader-header">
          <p className="preloader-title">JUZT MIRRORS</p>
          <p className="preloader-title rotating-word">ART</p>
        </div>
        <p className="preloader-counter">0</p>
        <p className="preloader-label">
          ACRYLIC DECOR MIRRORS
          <br />
          LOADING COLLECTION
        </p>
      </div>

      <section className="hero" aria-label="JUZT MIRRORS">
        {/* The card: one element, moved across the preloader to the bottom-right, then expanded to the hero background. */}
        <div className="hero-header-img" aria-hidden="true">
          {frames.map((src, i) => {
            const safeUrl = src.replace(/"/g, '\\"');
            return i === frames.length - 1 ? (
              <div
                key={`${i}-${src}`}
                className="hero-bg-frame hero-bg-frame--final"
                style={{ ["--hero-bg-desktop" as string]: `url("${safeUrl}")` } as React.CSSProperties}
              />
            ) : (
              <div
                key={`${i}-${src}`}
                className="hero-bg-frame"
                style={{ backgroundImage: `url("${safeUrl}")` }}
              />
            );
          })}
        </div>

        <div className="hero-header">
          <div className="hero-header-row hero-header-row--1">
            <h1>REFRAME</h1>
          </div>
          <div className="hero-header-row hero-header-row--2">
            <h1>SELF &amp;</h1>
          </div>
          <div className="hero-header-row hero-header-row--3">
            <h1>SPACE</h1>
          </div>
        </div>

        <div className="hero-scrim" aria-hidden="true" />

        <div className="hero-footer">
          <p className="hero-copy">
            Shatterproof acrylic mirrors for rooms with a point of view. Handcrafted, featherlight, and ready to hang.
          </p>
          <Link href="/collections/all" className="hero-cta">
            <span>Shop all mirrors</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}

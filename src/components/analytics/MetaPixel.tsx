"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";
const key = "juztmirrors:meta-ads:" + pixel;
type Choice = "allow" | "decline" | "ask" | null;
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};
const browser = () => window as Window & { fbq?: Pixel; _fbq?: Pixel };
let initialized = false;

function startPixel() {
  const w = browser();
  if (!w.fbq) {
    const fbq: Pixel = Object.assign(function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }, { queue: [] as unknown[][], loaded: true, version: "2.0", disablePushState: true });
    w.fbq = w._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  if (!initialized) {
    w.fbq("set", "autoConfig", false, pixel);
    w.fbq("init", pixel);
    initialized = true;
  }
  return w.fbq;
}

export function MetaPixel() {
  return /^\d{10,20}$/.test(pixel) ? <ConfiguredPixel /> : null;
}

function ConfiguredPixel() {
  const path = usePathname();
  const [choice, setChoice] = useState<Choice>(null);
  const last = useRef("");
  const settings = path === "/pages/privacy-policy";
  const publicPage = /^\/(?:$|about$|products\/|collections\/|blogs(?:\/|$))/.test(path);

  useEffect(() => {
    function read() {
      let value = null;
      try { value = localStorage.getItem(key); } catch { /* session only */ }
      setChoice(value === "allow" || value === "decline" ? value : "ask");
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  useEffect(() => {
    if (choice !== "allow" || !publicPage) {
      last.current = "";
      if (initialized) browser().fbq?.("consent", "revoke");
      return;
    }
    if (last.current === path) return;
    last.current = path;
    const fbq = startPixel();
    fbq("consent", "grant");
    fbq("trackSingle", pixel, "PageView");
  }, [choice, path, publicPage]);

  function choose(value: "allow" | "decline") {
    try { localStorage.setItem(key, value); } catch { /* session only */ }
    setChoice(value);
  }

  if (!choice || (!settings && (!publicPage || choice !== "ask"))) return null;
  return (
    <aside aria-label="Advertising cookies" className="fixed bottom-4 left-4 z-[1000] w-[min(23rem,calc(100vw-2rem))] rounded-xl bg-white p-4 text-sm text-black shadow-xl">
      <p>Allow Meta Pixel to share page views with Meta for advertising and measurement?
        {" "}<a className="underline" href="/pages/privacy-policy#payments-cookies">Privacy policy</a></p>
      <div className="mt-3 flex gap-2">
        {(["decline", "allow"] as const).map(value => (
          <button type="button" key={value} aria-pressed={choice === value} onClick={() => choose(value)}
            className="flex-1 rounded-lg border px-3 py-2 capitalize aria-pressed:bg-black aria-pressed:text-white">{value}</button>
        ))}
      </div>
    </aside>
  );
}

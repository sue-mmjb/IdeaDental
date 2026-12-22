"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { EASE } from "@/lib/motion";
import { MODEL, PLACE, SCREEN } from "./gate";
import s from "./opening.module.css";
import Stars from "./Stars";

/**
 * The opening experience (Sue, 2026-12-23): before the homepage, a short cinematic scene in which a
 * glossy 3D molar turns once around, light passes over the enamel, the logo's two stars sparkle beside
 * it and the official logo appears.
 * The logo then glides to its place in the menu, the tooth slips away into the smile in the photo,
 * and the homepage is there. About four seconds in all.
 *
 * It never stands between a visitor and the site:
 *   - Computers only. Phones, tablets, people who ask for less motion or less data, and search engines
 *     go straight in, and download none of it.
 *   - Skip, scrolling down, a click or any key opens the site at once.
 *   - The homepage loads underneath meanwhile. If the 3D is not ready in time, or cannot be drawn,
 *     the cover simply lifts; if scripts fail altogether, the stylesheet lifts it. Once it has
 *     begun to lift, a late scene does not start: the cover never comes back over the page.
 *
 * It plays every time the homepage opens (Sue, 2026-12-23): on arrival and on a refresh (gate.ts
 * decides, before anything is painted), and on coming home from another page of the site (decided
 * here). Not for a link to a section, such as /#pricing, nor for Back to a place further down the
 * page: those visitors are on their way to something.
 *
 * The visitor can turn the tooth with the mouse and drag it all the way round; while they play
 * with it, it stays a little longer. Scrolling up at the very top of the homepage brings the scene back
 * (Sue, 2026-12-23): it comes down from above the page and plays again. So does ?opening in the address.
 */

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const LOGO = `${base}/images/logo.png`;

declare global {
  interface Window {
    /** The 3D model on its way, if this visit opens with the scene. */
    __molar?: Promise<ArrayBuffer>;
  }
}

/** Whether the stylesheet has begun to lift the cover, by the clock and not by the last frame drawn. */
const lifting = (cover: HTMLElement) =>
  cover.getAnimations().some((a) => a instanceof CSSAnimation && a.startTime !== null && performance.now() - Number(a.startTime) >= Number(a.effect?.getTiming().delay));

/** A pause this long (milliseconds) ends one scrolling movement; the next one counts as new. */
const PAUSE = 220;
/** How far one movement has to pull: less than one notch of a mouse wheel, a clear stroke on a touchpad. */
const PULL = 80;

const fetchMolar = () =>
  fetch(MODEL).then((r) => {
    if (!r.ok) throw r.status;
    return r.arrayBuffer();
  });

const matches = (query: string) => matchMedia(query).matches;
/** The same conditions as in gate.ts. */
const allowed = () =>
  matches(SCREEN) && !matches("(prefers-reduced-motion: reduce)") && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Whether the last move between pages was Back or Forward: any click after it is a new move. */
let back = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => (back = true));
  window.addEventListener("click", () => (back = false), true);
}

/** The place on the homepage, kept for Back. Storage can be switched off; then Back starts at the top. */
const keepPlace = () => {
  try {
    sessionStorage.setItem(PLACE, String(Math.round(scrollY)));
  } catch {}
};
const wasFurtherDown = () => {
  try {
    return Number(sessionStorage.getItem(PLACE)) > innerHeight / 2;
  } catch {
    return false;
  }
};

const never = () => () => {};

export default function Opening({ skip }: { skip: string }) {
  const cover = useRef<HTMLDivElement>(null);
  /** False when this page was loaded by the browser (gate.ts has decided), true on coming home from another page. */
  const [cameHome] = useState(useSyncExternalStore(never, () => true, () => false));
  /** Counts the showings. Each has a cover of its own (its key), so nothing is left over from the last. */
  const [take, setTake] = useState(0);

  // Scrolling up at the top of the page. The movement has to begin there: whoever comes up the page in
  // one long sweep just arrives at the top.
  useEffect(() => {
    let last = -Infinity;
    let fromTop = false;
    let pulled = 0;
    const wheel = (e: WheelEvent) => {
      if (e.timeStamp - last > PAUSE) [fromTop, pulled] = [scrollY <= 0, 0];
      last = e.timeStamp;
      if (!fromTop || scrollY > 0 || e.ctrlKey) return;
      if (document.documentElement.dataset.opening || document.querySelector("dialog[open]")) return;
      pulled = Math.max(0, pulled - e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 33 : 1));
      if (pulled < PULL || !allowed()) return;
      fromTop = false;
      setTake((n) => n + 1);
    };
    window.addEventListener("wheel", wheel, { passive: true });
    return () => window.removeEventListener("wheel", wheel);
  }, []);

  // Leaving the homepage, for another page of the site or for good; and coming back to it as it was left
  // (the browser may keep the whole page), which at the top is an arrival like any other.
  useLayoutEffect(() => {
    const returned = (e: PageTransitionEvent) => {
      if (e.persisted && scrollY <= 0 && !document.documentElement.dataset.opening && allowed()) setTake((n) => n + 1);
    };
    window.addEventListener("pagehide", keepPlace);
    window.addEventListener("pageshow", returned);
    return () => {
      keepPlace();
      window.removeEventListener("pagehide", keepPlace);
      window.removeEventListener("pageshow", returned);
    };
  }, []);

  // Before the browser paints, so the homepage never flashes by ahead of the cover.
  useLayoutEffect(() => {
    const page = document.documentElement;
    const el = cover.current;
    if (!el) return;
    if (take || cameHome) {
      if (!take && (location.hash || !allowed() || (back && wasFurtherDown()))) {
        delete page.dataset.opening;
        return;
      }
      page.dataset.opening = "wait";
      window.__molar = window.__molar?.catch(fetchMolar) ?? fetchMolar();
    }
    if (take) {
      el.animate([{ transform: "translateY(-100%)" }, { transform: "none" }], { duration: 700, easing: EASE.out });
    }
    const model = window.__molar;
    if (page.dataset.opening !== "wait") return;
    // Lifted: take the cover away for good, so it is not there on a later return to the homepage.
    const lifted = (e: AnimationEvent) => e.target === el && delete page.dataset.opening;
    el.addEventListener("animationend", lifted);
    if (el.getAnimations().some((a) => a.playState === "finished")) delete page.dataset.opening;
    if (!model) return;
    let stop = () => {};
    let left = false;
    const giveUp = () => {
      if (page.dataset.opening && !lifting(el)) page.dataset.opening = "lift";
    };
    const scene = import("./play");
    const mesh = Promise.all([import("./molar"), model]).then(([{ readMolar }, file]) => readMolar(file));
    Promise.all([scene, mesh])
      .then(([{ play }, molar]) => {
        if (left || page.dataset.opening !== "wait" || lifting(el)) return;
        stop = play(el, molar, () => lifting(el)) ?? giveUp;
        if (stop === giveUp) giveUp();
      })
      .catch(giveUp);
    return () => {
      left = true;
      el.removeEventListener("animationend", lifted);
      stop();
    };
  }, [take, cameHome]);

  return (
    <div key={take} ref={cover} className={s.cover}>
      <div aria-hidden className={s.glow} />
      <div aria-hidden className={s.grain} style={{ backgroundImage: `url(${base}/images/grain.png)` }} />
      <div aria-hidden data-mark className={s.mark} style={{ maskImage: `url(${base}/images/logo-mark.svg)`, WebkitMaskImage: `url(${base}/images/logo-mark.svg)` }} />
      <canvas aria-hidden data-tooth className={s.tooth} />
      <Stars />
      {/* The official logo file, as in the menu. Lazy, so it is only fetched where the scene shows. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-logo src={LOGO} alt="" width={476} height={176} loading="lazy" className={s.logo} />
      <button type="button" data-skip className={s.skip}>
        {skip}
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 3.5 8.5 8 4 12.5M8.5 3.5 13 8l-4.5 4.5" />
        </svg>
      </button>
    </div>
  );
}

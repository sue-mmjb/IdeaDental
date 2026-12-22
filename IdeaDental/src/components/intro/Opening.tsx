"use client";

import { useLayoutEffect, useRef } from "react";
import s from "./opening.module.css";

/**
 * The top of the homepage on computers: a 3D scene the visitor scrolls through (Sue, 2026-12-23,
 * following the direction Astra gave). It lies in the hero, over the photo and under the menu, the
 * headline and the buttons, which are the hero's own.
 *
 *   1  A glossy molar comes out of the dark, turns once around, and the official logo appears.
 *   2  Scrolling moves the tooth to the right and the headline comes in on the left, while the logo
 *      glides to its place in the menu. Left alone, this happens by itself: nobody has to scroll
 *      or wait to read what the practice offers.
 *   3  Scrolling on, the studio clears, the tooth slips away into the smile in the photo, and the
 *      hero is there as it always was. Scrolling back up plays it all in reverse.
 *
 * Meanwhile the mouse turns the tooth and moves the camera, near things more than far ones, and
 * the tooth can be dragged all the way round.
 *
 * It never stands between a visitor and the site:
 *   - The menu and its appointment button are there from the first moment. The page scrolls as
 *     always; the scene only follows. Skip goes straight past it.
 *   - The entrance plays once per visit. After that the headline is there at once.
 *   - Phones, tablets, small windows, people who ask for less motion or less data, links to a
 *     section and search engines get the hero without it, and download none of it (gate.ts).
 *   - If the 3D is not ready in three seconds, or cannot be drawn, the scene lifts and the plain
 *     hero is there; if scripts fail altogether, the stylesheet lifts it. Once it has begun to
 *     lift, a late scene does not start: it never comes back over the page.
 *
 * Add ?opening to the address to see the entrance again.
 */

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const LOGO = `${base}/images/logo.png`;
const MARK = `url(${base}/images/logo-mark.svg)`;

declare global {
  interface Window {
    /** Marks the homepage for the scene, if this visitor gets it (gate.ts). */
    __opens?: () => void;
    /** The 3D model on its way. */
    __molar?: Promise<ArrayBuffer>;
  }
}

/** Whether the stylesheet has begun to lift the scene, by the clock and not by the last frame drawn. */
const lifting = (cover: HTMLElement) =>
  cover.getAnimations().some((a) => a instanceof CSSAnimation && a.startTime !== null && performance.now() - Number(a.startTime) >= Number(a.effect?.getTiming().delay));

/** The photos under the scene wait while they are covered (HeroSlideControls). */
const tell = (hero: HTMLElement, covered: boolean) => void hero.dispatchEvent(new CustomEvent("covered", { detail: covered }));

export default function Opening({ skip }: { skip: string }) {
  const cover = useRef<HTMLDivElement>(null);

  // Before the first paint: on the way here from another page the script in <head> has long run.
  useLayoutEffect(() => {
    const page = document.documentElement;
    const el = cover.current;
    const hero = el?.closest<HTMLElement>("[data-hero]");
    const track = hero?.parentElement;
    if (!el || !hero || !track) return;
    if (!page.dataset.opening) window.__opens?.();
    if (page.dataset.opening !== "wait") return;

    let stop = () => {};
    let left = false;
    const unmark = () => {
      delete page.dataset.opening;
      delete page.dataset.seen;
    };
    /** Take the scene away for good. The stretch it was scrolled through goes too, so the page stays put. */
    const over = () => {
      if (!page.dataset.opening) return;
      left = true;
      stop();
      const [y, run] = [scrollY, track.offsetHeight - hero.offsetHeight];
      unmark();
      delete window.__opens;
      if (y > 0) scrollTo({ top: Math.max(0, y - run), behavior: "instant" });
      tell(hero, false);
    };
    const lifted = (e: AnimationEvent) => {
      if (e.target === el) over();
    };
    const giveUp = () => {
      if (page.dataset.opening && !lifting(el)) page.dataset.opening = "lift";
    };
    el.addEventListener("animationend", lifted);
    if (el.getAnimations().some((a) => a.playState === "finished")) over();
    else {
      const scene = import("./play");
      const mesh = Promise.all([import("./molar"), window.__molar!]).then(([{ readMolar }, file]) => readMolar(file));
      Promise.all([scene, mesh])
        .then(([{ play }, molar]) => {
          if (left || page.dataset.opening !== "wait" || lifting(el)) return;
          const end = play({ cover: el, hero, track, seen: "seen" in page.dataset, late: () => lifting(el), covers: (on) => tell(hero, on), over }, molar);
          if (end) stop = end;
          else giveUp();
        })
        .catch(giveUp);
    }
    return () => {
      left = true;
      el.removeEventListener("animationend", lifted);
      stop();
      unmark();
    };
  }, []);

  return (
    <div ref={cover} className={s.cover}>
      <div aria-hidden data-studio className={s.studio}>
        <div className={s.glow} />
        <div data-pool className={s.pool} />
        <div data-mark className={s.mark} style={{ maskImage: MARK, WebkitMaskImage: MARK }} />
        <div data-dust className={s.dust} />
      </div>
      <canvas aria-hidden data-tooth className={s.tooth} />
      <div aria-hidden data-bokeh className={s.bokeh} />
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

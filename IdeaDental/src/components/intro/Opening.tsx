"use client";

import { useEffect, useRef } from "react";
import s from "./opening.module.css";

/**
 * The opening experience (Sue, 2026-12-23): before the homepage, a short cinematic scene in which a
 * glossy 3D molar turns once around, light passes over the enamel and the official logo appears.
 * The logo then glides to its place in the menu, the tooth slips away into the smile in the photo,
 * and the homepage is there. About four seconds in all.
 *
 * It never stands between a visitor and the site:
 *   - Computers only, once per visit, and only when the visit starts on the homepage. Phones,
 *     tablets, people who ask for less motion or less data, and search engines go straight in, and
 *     download none of it. gate.ts decides, before anything is painted.
 *   - Skip, scrolling, a click or any key opens the site at once.
 *   - The homepage loads underneath meanwhile. If the 3D is not ready in time, or cannot be drawn,
 *     the cover simply lifts; if scripts fail altogether, the stylesheet lifts it. Once it has
 *     begun to lift, a late scene does not start: the cover never comes back over the page.
 *
 * The visitor can turn the tooth with the mouse and drag it all the way round; while they play
 * with it, it stays a little longer. Add ?opening to the address to see it again.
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

export default function Opening({ skip }: { skip: string }) {
  const cover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = document.documentElement;
    const el = cover.current;
    const model = window.__molar;
    if (!el || page.dataset.opening !== "wait") return;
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
  }, []);

  return (
    <div ref={cover} className={s.cover}>
      <div aria-hidden className={s.glow} />
      <div aria-hidden data-mark className={s.mark} style={{ maskImage: `url(${base}/images/logo-mark.svg)`, WebkitMaskImage: `url(${base}/images/logo-mark.svg)` }} />
      <canvas aria-hidden data-tooth className={s.tooth} />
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

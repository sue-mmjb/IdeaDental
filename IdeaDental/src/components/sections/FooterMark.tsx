"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./footer-mark.module.css";

/**
 * The logo, as large as the rest of the footer leaves room for on one screen, pressed into the night
 * background at the very foot of the site, with a soft blue light behind it. Pointing at it (or touching it) moves a light across it.
 * Decoration only: the footer already carries the real logo with its alt text, so this one is
 * hidden from screen readers.
 *
 * The outline is public/images/logo-mark.svg, traced from the white logo by scripts/logo-mark.py.
 * The styles are in footer-mark.module.css.
 */
export default function FooterMark() {
  // The Pages build serves the site from a sub-path; a CSS file cannot know it, so the URL comes from here.
  const shape = `url("${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/logo-mark.svg")`;
  const wrap = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = wrap.current;
    const el = mark.current;
    if (!area || !el) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let aim = { x: 0, y: 0 }; // where the pointer is, within the mark
    let at: { x: number; y: number } | null = null; // where the light is

    // The light glides after the pointer instead of jumping with it.
    const step = () => {
      frame = 0;
      if (!at) return;
      const ease = calm.matches ? 1 : 0.18;
      at.x += (aim.x - at.x) * ease;
      at.y += (aim.y - at.y) * ease;
      el.style.setProperty("--x", `${at.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${at.y.toFixed(1)}px`);
      if (Math.abs(aim.x - at.x) + Math.abs(aim.y - at.y) > 0.4) frame = requestAnimationFrame(step);
    };
    const follow = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      aim = { x: e.clientX - box.left, y: e.clientY - box.top };
      at ??= { ...aim }; // on arrival the light comes on right under the pointer
      el.classList.add(s.lit);
      if (!frame) frame = requestAnimationFrame(step);
    };
    const leave = () => {
      el.classList.remove(s.lit); // fades out where it is
      at = null;
    };

    area.addEventListener("pointerenter", follow);
    area.addEventListener("pointermove", follow);
    area.addEventListener("pointerdown", follow);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointercancel", leave);
    return () => {
      area.removeEventListener("pointerenter", follow);
      area.removeEventListener("pointermove", follow);
      area.removeEventListener("pointerdown", follow);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointercancel", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className={s.room}>
      <div ref={wrap} className={s.wrap}>
        <div ref={mark} className={s.mark} style={{ "--shape": shape } as CSSProperties}>
          <div className={s.glow} />
          <div className={`${s.shape} ${s.fill}`} />
          <div className={`${s.shape} ${s.light}`}>
            <div className={s.beam} />
          </div>
          <div className={s.shape}>
            <div className={s.shade}>
              <div className={`${s.around} ${s.solid}`} />
            </div>
          </div>
          <div className={s.around}>
            <div className={s.rim}>
              <div className={`${s.shape} ${s.solid}`} />
            </div>
          </div>
          <div className={s.surface}>
            <div className={s.sheen} />
          </div>
        </div>
      </div>
    </div>
  );
}

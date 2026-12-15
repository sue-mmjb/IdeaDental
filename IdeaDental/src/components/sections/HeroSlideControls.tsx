"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The hero slideshow's controls: one dot per photo and a pause / play button.
 *
 * The photos themselves are drawn by Hero.tsx. Photo 1 is the hero as it always was; the others
 * are full-size photos stacked over it (`data-hero-slide`), invisible until this component marks
 * one `data-active`, which fades it in. The headline, text and buttons never change.
 *
 * It moves on by itself every few seconds, and stops doing so when a visitor picks a photo or
 * presses pause, while the tab is in the background and once the hero has scrolled out of view.
 * With "reduce motion" set it never moves on by itself.
 */

const SECONDS = 7;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function HeroSlideControls({ labels }: { labels: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);

  // Starts by itself only for visitors who have not asked for less motion.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = window.setTimeout(() => setPlaying(!calm), 0);
    return () => window.clearTimeout(start);
  }, []);

  // Show the chosen photo: the extra photos are numbered from 1, the hero itself is 0.
  useEffect(() => {
    const hero = root.current?.closest("[data-hero]");
    hero?.querySelectorAll<HTMLElement>("[data-hero-slide]").forEach((slide) => {
      const active = Number(slide.dataset.heroSlide) === shown;
      slide.dataset.active = String(active);
    });
  }, [shown]);

  useEffect(() => {
    const hero = root.current?.closest("[data-hero]");
    if (!hero) return;
    const watch = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    watch.observe(hero);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setShown((i) => (i + 1) % labels.length);
    }, SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [playing, inView, labels.length]);

  return (
    <div ref={root} role="group" aria-label="Hero photos" className="-ml-[13px] flex shrink-0 items-center gap-1">
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-label={`Photo ${i + 1} of ${labels.length}: ${label}`}
          aria-current={i === shown ? "true" : undefined}
          onClick={() => {
            setShown(i);
            setPlaying(false);
          }}
          // A small mark inside a full-size touch target.
          className={`group grid h-11 w-8 place-items-center rounded-full ${focus}`}
        >
          <span
            className={`block h-1.5 rounded-full transition-all duration-500 ease-out ${
              i === shown ? "w-6 bg-white" : "w-1.5 bg-white/45 group-hover:bg-white/80"
            }`}
          />
        </button>
      ))}
      <button
        type="button"
        aria-label={playing ? "Pause the photos" : "Play the photos"}
        onClick={() => setPlaying((p) => !p)}
        className={`ml-1 grid size-11 place-items-center rounded-full text-white/75 transition-colors hover:text-white ${focus}`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
          {playing ? <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /> : <path d="M4 2.2v11.6L13.5 8z" />}
        </svg>
      </button>
    </div>
  );
}

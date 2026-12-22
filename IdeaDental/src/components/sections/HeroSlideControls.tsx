"use client";

import { useEffect, useRef, useState } from "react";
import { useStrings } from "../LangProvider";

/**
 * The hero slideshow's controls: one dot per photo and a pause / play button. On a touch screen
 * the hero can also be swiped sideways.
 *
 * The photos are drawn by Hero.tsx. This component only gives each slide a state (active, leaving
 * or idle); hero.module.css turns that into the fade and the slow movement. A photo is never shown
 * before it has loaded, and a new choice made during a fade waits for that fade to finish, so the
 * picture cannot jump. The headline, text and buttons never change.
 *
 * It moves on by itself every 9 seconds. It stops when a visitor picks or swipes to a photo or
 * presses pause, and waits while the tab is in the background, the hero is out of view, or the 3D
 * scene on computers still covers the photos (intro/Opening.tsx).
 * With "reduce motion" set it never moves on by itself.
 */

const SECONDS = 9;
const FADE = 1100;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms));
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Let a slide download its photo or layers, and resolve once all can be drawn (false if one cannot). */
async function ready(slide: HTMLElement) {
  slide.dataset.ready = "true";
  // On small screens the front layers are not shown, and so never loaded.
  const photos = [...slide.querySelectorAll("img")].filter((photo) => getComputedStyle(photo).display !== "none");
  for (const photo of photos) photo.loading = "eager";
  await Promise.race([Promise.all(photos.map((photo) => photo.decode().catch(() => {}))), wait(6000)]);
  return photos.length > 0 && photos.every((photo) => photo.complete && photo.naturalWidth > 0);
}

/** Small screens: lay the cut-out patient over the lettering, in step with the photo behind her. */
async function bringForward(hero: HTMLElement) {
  hero.dataset.depth = "loading";
  const later = hero.querySelector<HTMLElement>("[data-later]");
  const photo = later?.querySelector("img");
  if (later && photo && getComputedStyle(later).display !== "none") {
    const drift = (el?: Element | null) => el?.getAnimations({ subtree: true }).find((a) => (a as CSSAnimation).animationName?.includes("zoom"));
    const front = drift(later);
    const back = drift(later.parentElement?.firstElementChild);
    if (front && back) front.currentTime = back.currentTime;
    photo.loading = "eager";
    await Promise.race([photo.decode().catch(() => {}), wait(6000)]);
  }
  hero.dataset.depth = "ready";
}

export default function HeroSlideControls({ labels }: { labels: string[] }) {
  const t = useStrings().hero;
  const count = labels.length;
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);
  const [covered, setCovered] = useState(false);
  const wanted = useRef(0); // what the visitor (or the timer) asked for last
  const current = useRef(0); // what is on screen
  const fading = useRef(false);

  // Once the page has loaded: fetch the other photos, then start moving on.
  useEffect(() => {
    let off = false;
    const begin = async () => {
      await wait(600);
      const hero = root.current?.closest<HTMLElement>("[data-hero]");
      if (hero && !off) await bringForward(hero);
      const slides = hero?.querySelectorAll<HTMLElement>("[data-hero-slide]") ?? [];
      for (const slide of slides) if (!off) await ready(slide);
      if (!off && !calm()) setPlaying(true);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      off = true;
      window.removeEventListener("load", begin);
    };
  }, []);

  useEffect(() => {
    wanted.current = shown;
    const hero = root.current?.closest("[data-hero]");
    if (!hero || fading.current) return;
    const slide = (i: number) => hero.querySelector<HTMLElement>(`[data-hero-slide="${i}"]`);
    const run = async () => {
      fading.current = true;
      while (wanted.current !== current.current) {
        const to = wanted.current;
        const next = slide(to);
        const old = slide(current.current);
        if (!next || !old || !(await ready(next))) {
          setShown(current.current);
          break;
        }
        old.dataset.state = "leaving";
        next.dataset.state = "active";
        current.current = to;
        await wait(calm() ? 260 : FADE + 60);
        old.dataset.state = "idle";
      }
      fading.current = false;
    };
    run();
  }, [shown]);

  useEffect(() => {
    const hero = root.current?.closest<HTMLElement>("[data-hero]");
    if (!hero) return;
    const watch = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    watch.observe(hero);

    // The 3D scene says when it covers the photos. It may have begun before this could listen.
    const cover = (on: boolean) => {
      setCovered(on);
      hero.toggleAttribute("data-covered", on);
    };
    const told = (e: Event) => cover((e as CustomEvent<boolean>).detail);
    cover("opening" in document.documentElement.dataset);
    hero.addEventListener("covered", told);

    // Sideways swipe. The browser keeps vertical scrolling (touch-action on the hero).
    let x = 0;
    let y = 0;
    const down = (e: TouchEvent) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    };
    const up = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      setPlaying(false);
      setShown((i) => (i + (dx < 0 ? 1 : count - 1)) % count);
    };
    // The planes shift a little with the mouse; hero.module.css decides how far each one goes.
    const mouse = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (((e.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
      hero.style.setProperty("--my", (((e.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
    };
    const rest = () => {
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
    };
    hero.addEventListener("pointermove", mouse, { passive: true });
    hero.addEventListener("pointerleave", rest);
    hero.addEventListener("touchstart", down, { passive: true });
    hero.addEventListener("touchend", up, { passive: true });
    return () => {
      watch.disconnect();
      hero.removeEventListener("covered", told);
      hero.removeEventListener("pointermove", mouse);
      hero.removeEventListener("pointerleave", rest);
      hero.removeEventListener("touchstart", down);
      hero.removeEventListener("touchend", up);
    };
  }, [count]);

  // Nothing moves behind a paused slideshow, or one nobody can see.
  const still = !playing || !inView || covered;
  const started = useRef(false);
  useEffect(() => {
    if (playing) started.current = true;
    const hero = root.current?.closest<HTMLElement>("[data-hero]");
    if (hero && started.current) hero.dataset.still = String(still);
  }, [playing, still]);

  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setShown((i) => (i + 1) % count);
    }, SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [still, count]);

  return (
    <div ref={root} data-hero-dots role="group" aria-label={t.photos} className="-ml-[13px] flex shrink-0 items-center gap-1">
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-label={t.photo(i + 1, count, label)}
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
        aria-label={playing ? t.pause : t.play}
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

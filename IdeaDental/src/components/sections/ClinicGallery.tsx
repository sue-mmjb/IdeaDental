"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { about, clinicPhotos as photos } from "@/lib/content";
import { Chevron } from "../icons";
import { SnapControls, useSnapTrack } from "../SnapCarousel";
import { ArrowPill } from "../ui";

/**
 * The About section: the text (passed in as children) and a "View Our Clinic" button on the
 * left, the photos of the practice on the right.
 *
 * From tablet up: one large photo with the other four as small ones underneath. Choosing a small
 * one fades it into the large frame. The large photo moves on by itself every few seconds; that
 * stops while the pointer or keyboard focus is on the gallery, while the gallery is off screen,
 * and for good once the visitor presses pause. With "reduce motion" set it never moves by itself.
 * Phones: one photo at a time, swiped sideways, with dots and arrows. Nothing moves by itself.
 *
 * Every photo, and the button, opens the photos larger in the browser's own <dialog>, which
 * keeps keyboard focus inside, closes on Escape and gives focus back to what opened it. A photo
 * is never shown there wider than its own file.
 */

const SECONDS = 6;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const round = `grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`;

/** Follows a media query, such as "is this a wide screen". False while the page is still on the server. */
function useMedia(query: string) {
  const subscribe = useCallback(
    (changed: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default function ClinicGallery({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(false);
  const wide = useMedia("(min-width: 48rem)");
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  const { ref: swipeRef, go: swipeTo } = useSnapTrack<HTMLUListElement>(setShown);

  const step = useCallback((by: number) => setShown((i) => (i + by + photos.length) % photos.length), []);
  const enlarge = (i: number) => {
    setShown(i);
    setOpen(true);
    dialog.current?.showModal();
  };

  // The large photo moves on by itself only on a wide screen, and only while nothing holds it.
  const moving = wide && !calm && !paused && !hovered && !focused && !open && inView;
  useEffect(() => {
    if (!moving) return;
    // Restarts whenever the photo changes, so a chosen photo always gets its full time.
    const timer = window.setInterval(() => {
      if (!document.hidden) step(1);
    }, SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [moving, shown, step]);

  useEffect(() => {
    if (!root.current) return;
    const watch = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  // On a phone the swiped row follows the photo chosen in the enlarged view. Only then: during a
  // swipe the row leads and the dots follow.
  useEffect(() => {
    if (open && !wide) swipeTo(shown, false);
  }, [open, shown, wide, swipeTo]);

  // Turning a phone upright again brings the row back to the photo that was showing.
  const latest = useRef(0);
  useEffect(() => {
    latest.current = shown;
  }, [shown]);
  useEffect(() => {
    if (!wide) swipeTo(latest.current, false);
  }, [wide, swipeTo]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setOpen(false);
    el.addEventListener("keydown", onKey);
    el.addEventListener("close", onClose);
    return () => {
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("close", onClose);
    };
  }, [step]);

  const photo = photos[shown];

  return (
    <div className="container-x grid items-center gap-9 md:grid-cols-[0.46fr_0.54fr] md:gap-10 lg:gap-16 xl:gap-20">
      <div>
        {children}
        <div data-reveal className="mt-7">
          <ArrowPill type="button" onClick={() => enlarge(shown)}>
            {about.galleryButton}
          </ArrowPill>
        </div>
      </div>

      <div ref={root} data-reveal className="w-full min-w-0 md:max-w-[640px] md:justify-self-end">
        {/* Tablet and desktop: the large photo and four small ones. */}
        <div
          className="hidden md:block"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          // Keyboard focus only: after a mouse click on "play" the photos should move on again.
          onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
          onBlur={() => setFocused(false)}
        >
          <div className="group relative aspect-[4/3] overflow-hidden rounded-card bg-surface">
            {photos.map((p, i) => (
              <Image
                key={p.src}
                src={p.src}
                alt=""
                fill
                sizes="(min-width: 1280px) 640px, 54vw"
                className={`object-cover transition-[opacity,scale] duration-[600ms,700ms] ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
                  i === shown ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            <button
              type="button"
              onClick={() => enlarge(shown)}
              aria-label={`Enlarge photo: ${photo.alt}`}
              className={`absolute inset-0 cursor-zoom-in rounded-card focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white`}
            />
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-night/60 px-3.5 py-1.5 text-[13px] leading-none text-white backdrop-blur-sm">
              {shown + 1} / {photos.length}
            </p>
            {!calm && (
              <button
                type="button"
                aria-label={paused ? "Play the clinic photos" : "Pause the clinic photos"}
                onClick={() => setPaused((p) => !p)}
                className="absolute bottom-2 right-2 grid size-11 place-items-center rounded-full bg-night/60 text-white backdrop-blur-sm transition-colors hover:bg-night/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
                  {paused ? <path d="M4 2.2v11.6L13.5 8z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
                </svg>
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-4 gap-3">
            {/* Four fixed places: the buttons stay put when the photos in them change, so keyboard
                focus is never lost. */}
            {photos
              .filter((p) => p !== photo)
              .map((p, place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setShown(photos.indexOf(p))}
                  aria-label={`Show photo: ${p.alt}`}
                  className={`group/thumb relative aspect-[4/3] overflow-hidden rounded-[14px] bg-surface ring-1 ring-ink/10 transition-shadow hover:ring-2 hover:ring-primary/60 ${focus}`}
                >
                  <Image key={p.src} src={p.src} alt="" fill sizes="160px" className="object-cover transition-[scale] duration-500 ease-out group-hover/thumb:scale-[1.03] motion-reduce:transition-none" />
                </button>
              ))}
          </div>
        </div>

        {/* Phones: one photo at a time, swiped sideways. */}
        <div className="md:hidden">
          <ul ref={swipeRef} role="list" className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-card">
            {photos.map((p, i) => (
              <li key={p.src} className="w-full shrink-0 snap-center">
                <button
                  type="button"
                  onClick={() => enlarge(i)}
                  aria-label={`Enlarge photo: ${p.alt}`}
                  className={`relative block aspect-[4/3] w-full overflow-hidden rounded-card bg-surface focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white`}
                >
                  <Image src={p.src} alt={p.alt} fill sizes="100vw" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
          <SnapControls count={photos.length} shown={shown} go={swipeTo} name="photo" className="mt-2" />
        </div>
      </div>

      <dialog
        ref={dialog}
        data-photo-viewer
        aria-label="Photos of the practice"
        // A click on the dimmed page around the photo lands on the dialog itself.
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-white opacity-100 transition-opacity duration-300 ease-out backdrop:bg-night/85 backdrop:backdrop-blur-[3px] open:starting:opacity-0"
      >
        <figure className="flex w-[min(100vw-24px,var(--photo-w))] flex-col gap-3" style={{ "--photo-w": `${Math.min(photo.width, 1100)}px` } as React.CSSProperties}>
          <div
            className="relative overflow-hidden rounded-[14px] bg-night md:rounded-card"
            // Never taller than the screen leaves room for: the width shrinks with it.
            style={{ aspectRatio: `${photo.width} / ${photo.height}`, maxHeight: "calc(100dvh - 150px)", marginInline: "auto", width: `min(100%, calc((100dvh - 150px) * ${photo.width / photo.height}))` }}
          >
            {open && <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="(min-width: 1100px) 1100px, 100vw" className="object-cover" />}
          </div>
          <figcaption className="flex items-center justify-between gap-3">
            <p className="text-[14px] leading-snug text-white/85">
              {photo.alt}
              <span className="ml-2 text-white/55">
                {shown + 1} / {photos.length}
              </span>
            </p>
            <div className="flex shrink-0 gap-2">
              <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={round}>
                <Chevron dir="left" className="size-5" />
              </button>
              <button type="button" aria-label="Next photo" onClick={() => step(1)} className={round}>
                <Chevron dir="right" className="size-5" />
              </button>
              <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className={round}>
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                </svg>
              </button>
            </div>
          </figcaption>
        </figure>
      </dialog>
    </div>
  );
}

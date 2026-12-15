"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { officePhotos } from "@/lib/content";
import { Chevron } from "../icons";

/**
 * The photos of the practice in the About section: two rows that end flush on both sides. The
 * team at work sits beside the consultation room, then three smaller views of the office.
 *
 * Each photo is a button that opens it larger in the browser's own <dialog>, which keeps keyboard
 * focus inside, closes on Escape and gives focus back to the photo that opened it. Inside, the
 * arrows on screen and on the keyboard step through all five. A photo is never shown wider than
 * its own file, so the three small originals stay sharp.
 */

const photos = [...officePhotos.lead, ...officePhotos.small];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const tile = `group relative min-w-0 cursor-zoom-in overflow-hidden rounded-[14px] bg-surface md:rounded-card ${focus}`;
const round = `grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`;

export default function OfficePhotos() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(0);

  const open = (i: number) => {
    setShown(i);
    dialog.current?.showModal();
  };
  const step = (by: number) => setShown((i) => (i + by + photos.length) % photos.length);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  const photo = photos[shown];

  return (
    <>
      <div data-reveal className="grid gap-2.5 md:gap-3">
        <div className="flex gap-2.5 md:gap-3">
          {officePhotos.lead.map((p, i) => (
            // Width in proportion to the photo's own shape, so both come out the same height.
            <button
              key={p.src}
              type="button"
              onClick={() => open(i)}
              aria-label={`Enlarge photo: ${p.alt}`}
              className={tile}
              style={{ flex: `${p.width / p.height} 1 0%`, aspectRatio: `${p.width} / ${p.height}` }}
            >
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2.5 md:gap-3">
          {officePhotos.small.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => open(officePhotos.lead.length + i)}
              aria-label={`Enlarge photo: ${p.alt}`}
              className={tile}
              style={{ aspectRatio: `${p.width} / ${p.height}` }}
            >
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 19vw, 33vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
            </button>
          ))}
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
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="(min-width: 1100px) 1100px, 100vw" className="object-cover" />
          </div>
          <figcaption className="flex items-center justify-between gap-3">
            <p className="text-left text-[14px] leading-snug text-white/85">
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
    </>
  );
}

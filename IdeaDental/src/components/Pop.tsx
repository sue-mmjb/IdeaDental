"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { EASE } from "@/lib/motion";
import { delay } from "@/lib/motion-tokens";

/**
 * Content pops into view as the visitor scrolls: each block fades in and rises by itself, once, as it
 * comes up from the foot of the screen, and neighbours follow one another. After the site Sue pointed
 * to (Diamond Smiles) and Astra's timings, on every page, in every browser.
 *
 *   data-reveal   headings, text, questions: fade and rise ("phone" = as one block on phones only)
 *   data-tile     cards: come up from deeper, turning in from their side (--side, -1 or 1)
 *                 "wide" = a card of its own from tablet up only; "flat" = patient photos, never tilted
 *
 * Prices, contact details and the booking buttons are not marked: they are there from the start.
 *
 * Nothing can stay hidden: only this script hides anything, so without it the page is simply there.
 * It never hides what is already on screen. What is reached from above, by a jump or with the
 * keyboard shows at once. In print and with "reduce motion" nothing is hidden (depth.css).
 */
const WIDE = "(min-width: 48rem)";
/** A block pops once it is this far up from the foot of the screen. */
const LINE = "0px 0px -12% 0px";
/** Below that line it pops too, once the page has been still for this long (milliseconds). */
const REST = 500;
/** However many arrive together, the last one does not wait longer than this many steps; quicker on phones. */
const STEPS = { wide: 5, phone: 2 };

function pop(el: HTMLElement, order: number, wide: boolean) {
  delete el.dataset.pop;
  const tile = el.dataset.tile;
  let from = `translateY(${wide ? 56 : 30}px)`;
  if (tile === "flat") from = `translateY(${wide ? 110 : 54}px) scale(${wide ? 0.84 : 0.9})`;
  else if (tile !== undefined) {
    const side = Number(getComputedStyle(el).getPropertyValue("--side")) || 0;
    from = wide
      ? `perspective(1100px) translate(${side * 90}px, 130px) rotateX(26deg) rotateY(${side * 16}deg) scale(0.78)`
      : `translate(${side * 20}px, 54px) scale(0.88)`;
  }
  const wait = Math.min(order, wide ? STEPS.wide : STEPS.phone) * delay.stagger * 1000;
  const run = { duration: (tile === undefined ? 700 : 900) * (wide ? 1 : 0.75), delay: wait, fill: "backwards" } as const;
  el.animate([{ transform: from }, { transform: "none" }], { ...run, easing: EASE.out });
  // The fade is over well before the movement, so a block can be read while it settles.
  el.animate([{ opacity: 0 }, { opacity: 1 }], { ...run, duration: wide ? 420 : 280, easing: "ease-out" });
}

export default function Pop() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = matchMedia(WIDE).matches;
    const blocks = document.querySelectorAll<HTMLElement>(
      wide ? "[data-reveal]:not([data-reveal=phone]), [data-tile]" : "[data-reveal], [data-tile]:not([data-tile=wide])",
    );
    const known = new WeakSet<Element>();
    const done = (el: Element) => {
      watch.unobserve(el);
      foot.unobserve(el);
      edge.delete(el as HTMLElement);
    };
    const watch: IntersectionObserver = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const { target, isIntersecting, boundingClientRect: box } of entries) {
          const el = target as HTMLElement;
          const first = !known.has(el);
          known.add(el);
          // Between the line and the foot of the screen it is already in sight: leave it be. Anything
          // else waits, above as well: coming from another page, the old scroll position still holds.
          const inSight = isIntersecting || (box.height > 0 && box.top >= 0 && box.top < innerHeight);
          if (first && !inSight) el.dataset.pop = "wait";
          else if (first || isIntersecting) {
            done(el);
            if (el.dataset.pop !== "wait") continue;
            if (box.top < 0) delete el.dataset.pop;
            else pop(el, order++, wide);
          }
        }
      },
      { rootMargin: LINE },
    );

    // What is in sight but still below the line when the scrolling stops.
    const edge = new Set<HTMLElement>();
    const foot = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => (isIntersecting ? edge.add(target as HTMLElement) : edge.delete(target as HTMLElement))),
    );
    let rest = 0;
    const settle = () => {
      let order = 0;
      for (const el of [...edge]) {
        done(el);
        if (el.dataset.pop === "wait") pop(el, order++, wide);
      }
    };
    const scrolled = () => {
      clearTimeout(rest);
      rest = window.setTimeout(settle, REST);
    };
    addEventListener("scroll", scrolled, { passive: true });

    blocks.forEach((el) => {
      watch.observe(el);
      foot.observe(el);
    });

    const show = (e: FocusEvent) => {
      for (let el = (e.target as Element).closest<HTMLElement>("[data-pop]"); el; el = el.parentElement?.closest<HTMLElement>("[data-pop]") ?? null)
        delete el.dataset.pop;
    };
    document.addEventListener("focusin", show);
    return () => {
      watch.disconnect();
      foot.disconnect();
      clearTimeout(rest);
      removeEventListener("scroll", scrolled);
      document.removeEventListener("focusin", show);
      blocks.forEach((el) => delete el.dataset.pop);
    };
  }, [path]);
  return null;
}

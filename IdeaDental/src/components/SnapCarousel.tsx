"use client";

import { useCallback, useEffect, useRef } from "react";
import { Chevron } from "./icons";

/**
 * A row that is swiped sideways with the browser's own scroll snapping, plus the controls under
 * it. Used on phones by the Why Us cards and the clinic photos.
 *
 * `useSnapTrack` goes on the scrolling row. It reports which item is in view as the row moves
 * and can move the row to an item. Nothing here moves by itself, and a sideways swipe never gets
 * in the way of scrolling the page.
 */
export function useSnapTrack<T extends HTMLElement>(onChange: (index: number) => void) {
  const ref = useRef<T>(null);
  // Where a tap on a dot or arrow is taking the row, until it gets there. The dots show it at once,
  // so quick taps each count instead of being lost while the row is still moving.
  const target = useRef<number | null>(null);

  /** The item nearest the start of the row; the last one once the row is scrolled to its end. */
  const index = useCallback(() => {
    const el = ref.current;
    const items = el ? ([...el.children] as HTMLElement[]) : [];
    if (!el || !items.length) return 0;
    const room = el.scrollWidth - el.clientWidth;
    if (room > 2 && el.scrollLeft >= room - 2) return items.length - 1;
    let best = 0;
    let nearest = Infinity;
    items.forEach((item, i) => {
      const away = Math.abs(item.offsetLeft - items[0].offsetLeft - el.scrollLeft);
      if (away < nearest) {
        nearest = away;
        best = i;
      }
    });
    return best;
  }, []);

  const go = useCallback((i: number, smooth = true) => {
    const el = ref.current;
    const items = el ? ([...el.children] as HTMLElement[]) : [];
    if (!el || !items[i]) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = Math.min(items[i].offsetLeft - items[0].offsetLeft, el.scrollWidth - el.clientWidth);
    if (Math.abs(left - el.scrollLeft) > 2) target.current = i;
    onChange(i);
    el.scrollTo({ left, behavior: smooth && !calm ? "smooth" : "instant" });
  }, [onChange]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const at = index();
        if (target.current !== null && target.current !== at) return;
        target.current = null;
        onChange(at);
      });
    };
    // A finger, pen or wheel on the row takes over from a tap still under way.
    const takeOver = () => {
      target.current = null;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", takeOver, { passive: true });
    el.addEventListener("wheel", takeOver, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", takeOver);
      el.removeEventListener("wheel", takeOver);
      cancelAnimationFrame(frame);
    };
  }, [index, onChange]);

  return { ref, go };
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const arrow = `grid size-11 place-items-center rounded-full border border-ink/20 bg-white text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-35 disabled:hover:border-ink/20 disabled:hover:text-ink ${focus}`;

/** One dot per item and a previous / next pair. `name` says what one item is: "reason", "photo". */
export function SnapControls({
  count,
  shown,
  go,
  name,
  className = "",
}: {
  count: number;
  shown: number;
  go: (index: number) => void;
  name: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div role="group" aria-label={`Choose a ${name}`} className="-ml-[13px] flex items-center">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show ${name} ${i + 1} of ${count}`}
            aria-current={i === shown ? "true" : undefined}
            onClick={() => go(i)}
            // A small mark inside a full-size touch target.
            className={`group grid h-11 w-8 place-items-center rounded-full ${focus}`}
          >
            <span className={`block h-1.5 rounded-full transition-all duration-300 ease-out ${i === shown ? "w-6 bg-primary" : "w-1.5 bg-ink/25 group-hover:bg-ink/50"}`} />
          </button>
        ))}
      </div>
      <div className="flex shrink-0 gap-2">
        <button type="button" aria-label={`Previous ${name}`} disabled={shown === 0} onClick={() => go(shown - 1)} className={arrow}>
          <Chevron dir="left" className="size-4" />
        </button>
        <button type="button" aria-label={`Next ${name}`} disabled={shown === count - 1} onClick={() => go(shown + 1)} className={arrow}>
          <Chevron dir="right" className="size-4" />
        </button>
      </div>
    </div>
  );
}

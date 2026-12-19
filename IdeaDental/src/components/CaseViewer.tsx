"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Result } from "@/lib/content";
import { Chevron } from "./icons";
import { useStrings } from "./LangProvider";

/**
 * The before and after photos, full screen, to look at closely. One viewer per page: any button
 * with data-case="<result key>" opens it on that case.
 *
 * The photo is the original file, untouched. Each file holds both pictures, one above the other,
 * with the practice's own lettering on black bands between them; the viewer shows the two pictures
 * through two windows onto that one file and writes the same labels as text. Nothing is redrawn,
 * stretched or sharpened.
 *
 * Phone: pinch or double-tap to zoom, drag to look around, swipe to the next case at normal size.
 * Computer: buttons, wheel or double-click to zoom, drag or arrow keys to look around, Escape to
 * close. Before and after always zoom and move together, to the same spot in each picture, whichever
 * one is touched (Sue, 2026-12-19: every case should behave the same).
 */

/** Where the two pictures sit in every results file, as fractions of its height. The width is full. */
const WINDOWS = [
  { top: 34 / 600, height: 238.5 / 600 },
  { top: 307.5 / 600, height: 258 / 600 },
] as const;

/** Scale, and how far the picture is moved, in widths and heights of its window. */
type View = { z: number; x: number; y: number };
const HOME: View = { z: 1, x: 0, y: 0 };
const STEP = 1.5;

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const within = ({ z, x, y }: View): View => ({ z, x: clamp(x, 1 - z, 0), y: clamp(y, 1 - z, 0) });
/** Zoom to `z` keeping the spot (px, py) where it is. */
const zoomAt = (v: View, z: number, px = 0.5, py = 0.5) =>
  within({ z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z });

/** Which of the two pictures something on the stage belongs to. */
function paneAt(target: EventTarget | null) {
  const el = target instanceof Element ? target.closest<HTMLElement>("[data-pane]") : null;
  return el ? Number(el.dataset.pane) : null;
}
const boxOf = (stage: HTMLElement, pane: number) => stage.querySelector(`[data-pane="${pane}"]`)!.getBoundingClientRect();
/** A point on screen, as fractions of a picture's window. */
const spotIn = (b: DOMRect, x: number, y: number) => ({ x: (x - b.left) / b.width, y: (y - b.top) / b.height });

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white!";
const round = `grid size-12 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent ${focus}`;

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function CaseViewer({ cases }: { cases: Result[] }) {
  const t = useStrings().viewer;
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [views, setViews] = useState<[View, View]>([HOME, HOME]);
  const [held, setHeld] = useState(false);
  /** How far the pair has been dragged sideways towards another case, in px. */
  const [slide, setSlide] = useState(0);
  const [most, setMost] = useState(3);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ pane: number; x: number; y: number; moved: number; pinch?: number; from: [View, View]; mid?: { x: number; y: number } } | null>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });

  const current = index === null ? null : cases[index];
  const zoomed = views.some((v) => v.z > 1.01);
  const level = Math.max(views[0].z, views[1].z);

  /** Change both pictures the same way. `pane` is the one a gesture started on (null: the buttons). */
  const change = (pane: number | null, next: (v: View) => View) =>
    setViews((v) => {
      const both = next(v[pane ?? 0]);
      return [both, both];
    });

  const go = (by: number) => {
    if (index === null) return;
    setViews([HOME, HOME]);
    setIndex((index + by + cases.length) % cases.length);
  };

  // Open from any button on the page that names a case.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const key = e.target instanceof Element ? e.target.closest("[data-case]")?.getAttribute("data-case") : null;
      const at = cases.findIndex((c) => c.key === key);
      const el = dialog.current;
      if (at < 0 || !el || el.open) return;
      setViews([HOME, HOME]);
      setIndex(at);
      el.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [cases]);

  // A turned phone or a resized window: start again from the whole picture.
  useEffect(() => {
    const reset = () => setViews([HOME, HOME]);
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  // The wheel zooms where the mouse is. With Ctrl held it is the browser's own zoom, left alone.
  // React's wheel listener is passive and cannot hold the page still, hence this one.
  const changeLatest = useRef(change);
  useEffect(() => {
    changeLatest.current = change;
  });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      const pane = paneAt(e.target);
      if (e.ctrlKey || e.metaKey || pane === null) return;
      e.preventDefault();
      const p = spotIn(boxOf(el, pane), e.clientX, e.clientY);
      changeLatest.current(pane, (v) => zoomAt(v, clamp(v.z * Math.exp(-e.deltaY / 500), 1, most), p.x, p.y));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [most]);

  const box = (pane: number) => boxOf(stage.current!, pane);
  const spot = (pane: number, x: number, y: number) => spotIn(box(pane), x, y);

  /** As far as the file has detail to show: up to 3x, less when its pixels are already drawn large. */
  function measure(naturalWidth: number) {
    const width = stage.current?.querySelector("[data-pane]")?.clientWidth;
    if (width) setMost(clamp((naturalWidth / width) * 2.6, 2, 3));
  }

  const points = () => [...fingers.current.values()];
  const spread = () => {
    const [a, b] = points();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const middle = () => {
    const [a, b] = points();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  function down(e: ReactPointerEvent) {
    if (e.button !== 0) return;
    const pane = gesture.current?.pane ?? paneAt(e.target);
    if (pane === null || fingers.current.size >= 2) return;
    stage.current?.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setHeld(true);
    if (fingers.current.size === 2) {
      setSlide(0);
      gesture.current = { pane, x: 0, y: 0, moved: 99, pinch: spread(), mid: middle(), from: views };
    } else {
      gesture.current = { pane, x: e.clientX, y: e.clientY, moved: 0, from: views };
    }
  }

  function move(e: ReactPointerEvent) {
    const g = gesture.current;
    if (!g || !fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const b = box(g.pane);
    if (g.pinch && g.mid && fingers.current.size === 2) {
      const now = middle();
      const start = spot(g.pane, g.mid.x, g.mid.y);
      const ratio = spread() / g.pinch;
      const shift = { x: (now.x - g.mid.x) / b.width, y: (now.y - g.mid.y) / b.height };
      change(g.pane, () => {
        const from = g.from[g.pane];
        const v = zoomAt(from, clamp(from.z * ratio, 1, most), start.x, start.y);
        return within({ z: v.z, x: v.x + shift.x, y: v.y + shift.y });
      });
      return;
    }
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    g.moved = Math.max(g.moved, Math.hypot(dx, dy));
    const from = g.from[g.pane];
    if (from.z > 1.01) change(g.pane, () => within({ z: from.z, x: from.x + dx / b.width, y: from.y + dy / b.height }));
    // Sideways at normal size: on the way to another case. Never while anything is enlarged.
    else if (!zoomed && e.pointerType !== "mouse" && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) setSlide(dx);
  }

  function up(e: ReactPointerEvent) {
    const g = gesture.current;
    if (!g || !fingers.current.delete(e.pointerId)) return;
    if (fingers.current.size === 1) {
      // One finger of a pinch lifted: the other carries on as a drag, from where things are now.
      const [p] = points();
      gesture.current = { pane: g.pane, x: p.x, y: p.y, moved: 99, from: views };
      return;
    }
    gesture.current = null;
    setHeld(false);
    setSlide(0);
    if (e.type === "pointercancel") return;
    if (Math.abs(slide) > 60) return go(slide < 0 ? 1 : -1);
    if (g.moved > 10) return;
    // Two quick taps in one place: zoom in there, or back out.
    const tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    const twice = tap.t - lastTap.current.t < 320 && Math.hypot(tap.x - lastTap.current.x, tap.y - lastTap.current.y) < 36;
    lastTap.current = twice ? { t: 0, x: 0, y: 0 } : tap;
    if (!twice) return;
    const p = spot(g.pane, e.clientX, e.clientY);
    const out = views[g.pane].z > 1.01;
    change(g.pane, (v) => (out ? HOME : zoomAt(v, most, p.x, p.y)));
  }

  function key(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // the browser's own zoom and shortcuts
    const nudge: Record<string, [number, number]> = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] };
    if (e.key in nudge) {
      const [x, y] = nudge[e.key];
      if (zoomed) change(null, (v) => within({ z: v.z, x: v.x + x, y: v.y + y }));
      else if (x) go(x > 0 ? -1 : 1);
      else return;
    } else if (e.key === "+" || e.key === "=") change(null, (v) => zoomAt(v, Math.min(most, v.z * STEP)));
    else if (e.key === "-") change(null, (v) => zoomAt(v, Math.max(1, v.z / STEP)));
    else if (e.key === "0") setViews([HOME, HOME]);
    else return;
    e.preventDefault();
  }

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      data-modal
      aria-labelledby="case-title"
      onKeyDown={key}
      onClose={() => {
        fingers.current.clear();
        gesture.current = null;
        setHeld(false);
        setSlide(0);
        setIndex(null);
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-[#04202d] p-0 text-white opacity-100 transition-opacity duration-200 ease-out open:starting:opacity-0 motion-reduce:transition-none"
    >
      {/* The stage is always here, so its listeners are; what it shows depends on the case. */}
      <div className="flex h-dvh flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
        <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-2 md:px-6">
          <div className="min-w-0" aria-live="polite">
            <h2 id="case-title" className="truncate font-display text-[18px] font-semibold tracking-[-0.01em] md:text-[20px]">
              {current?.treatment}
            </h2>
            {current && index !== null && (
              <p className="text-[13px] text-white/75">
                {current.category} · {t.position(index + 1, cases.length)}
              </p>
            )}
          </div>
          <button type="button" aria-label={t.close} onClick={close} className={`${round} bg-white/10`}>
            <Glyph d="M6 6l12 12M18 6 6 18" />
          </button>
        </div>

        <div
          ref={stage}
          data-stage
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={`case-stage flex min-h-0 flex-1 touch-none select-none items-center justify-center gap-2 px-3 md:gap-4 md:px-6 ${
            zoomed ? (held ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"
          }`}
          style={{ translate: `${slide * 0.5}px`, transition: held ? "none" : "translate 200ms ease-out" }}
        >
          {current &&
            WINDOWS.map((w, i) => {
              const v = views[i];
              const label = i === 0 ? t.before : `${t.after}${current.timing ? ` · ${current.timing}` : ""}`;
              return (
                <figure key={i} data-pane={i} className="case-pane relative overflow-hidden rounded-xl bg-black">
                  <div
                    className="absolute inset-0 origin-top-left motion-reduce:transition-none"
                    style={{
                      transform: `translate(${v.x * 100}%, ${v.y * 100}%) scale(${v.z})`,
                      transition: held ? "none" : "transform 200ms ease-out",
                    }}
                  >
                    <Image
                      key={current.key}
                      src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/results/${current.key}.jpg`}
                      alt={`${current.treatment}, ${i === 0 ? t.before.toLowerCase() : `${t.after.toLowerCase()}${current.timing ? `, ${current.timing}` : ""}`}`}
                      width={400}
                      height={600}
                      unoptimized
                      loading="eager"
                      draggable={false}
                      onLoad={(e) => measure(e.currentTarget.naturalWidth)}
                      className="absolute left-0 h-auto w-full max-w-none"
                      style={{ height: `${100 / w.height}%`, top: `${(-w.top / w.height) * 100}%` }}
                    />
                  </div>
                  <figcaption className="pointer-events-none absolute left-2 top-2 rounded-full bg-[#04202d]/85 px-3 py-1 text-[13px] font-medium">
                    {label}
                  </figcaption>
                </figure>
              );
            })}
        </div>

        <div className="flex shrink-0 items-center justify-center gap-1 px-2 py-2 sm:gap-3">
          <button type="button" aria-label={t.previous} onClick={() => go(-1)} disabled={cases.length < 2} className={round}>
            <Chevron dir="left" className="size-5" />
          </button>
          <div role="group" aria-label={t.zoom} className="flex items-center rounded-full bg-white/10">
            <button type="button" aria-label={t.zoomOut} disabled={!zoomed} onClick={() => change(null, (v) => zoomAt(v, Math.max(1, v.z / STEP)))} className={round}>
              <Glyph d="M6 12h12" />
            </button>
            <button
              type="button"
              aria-label={t.zoomIn}
              disabled={views[0].z >= most - 0.01 && views[1].z >= most - 0.01}
              onClick={() => change(null, (v) => zoomAt(v, Math.min(most, v.z * STEP)))}
              className={round}
            >
              <Glyph d="M6 12h12M12 6v12" />
            </button>
            <button
              type="button"
              aria-label={t.resetLabel(level.toFixed(1))}
              disabled={!zoomed}
              onClick={() => setViews([HOME, HOME])}
              className={`h-12 min-w-[92px] rounded-full px-4 text-[14px] font-medium tabular-nums transition-colors hover:bg-white/15 disabled:opacity-60 disabled:hover:bg-transparent ${focus}`}
            >
              {zoomed ? t.reset(level.toFixed(1)) : "1.0×"}
            </button>
          </div>
          <button type="button" aria-label={t.next} onClick={() => go(1)} disabled={cases.length < 2} className={round}>
            <Chevron dir="right" className="size-5" />
          </button>
        </div>
      </div>
    </dialog>
  );
}

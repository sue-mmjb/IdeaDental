"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { openAppointment } from "@/lib/appointment";
import { insurance, pricing, pricingDisclaimer } from "@/lib/content";
import { clearEstimate, useEstimate } from "@/lib/estimate";
import { raisePlus } from "../ui";
import PriceTable from "./PriceTable";

/**
 * The price list as a panel that slides up over the page, behind the Pricing button of the phone
 * bar. The page underneath never moves, so closing it leaves the visitor where they were.
 *
 * It shows the same list, the same picks and the same total as the Pricing section (PriceTable and
 * lib/estimate.ts); nothing about prices is written here.
 *
 * Built on the browser's own <dialog>, like the appointment panel: it keeps keyboard focus inside,
 * closes on Escape (and the Android back gesture) and gives focus back to the Pricing button.
 */

const SLIDE = 300;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
/** "Crown & abutment" is found by "crown and", and extra spaces or capitals never matter. */
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function Cross({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}

export type SheetHandle = { open: () => void };

type Props = {
  /** Filled with the panel's open() once it is ready. Not called `ref`: this panel is loaded on demand. */
  handle: Ref<SheetHandle>;
  onToggle: (open: boolean) => void;
  /** Called once, when the panel has loaded and can open. */
  onReady?: () => void;
};

export default function PricingSheet({ handle, onToggle, onReady }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const closing = useRef(0);
  const [shown, setShown] = useState(false);
  const [typing, setTyping] = useState(false);
  const [query, setQuery] = useState("");
  const { count, total, message } = useEstimate();
  const router = useRouter();

  const words = plain(query).split(" ").filter(Boolean);
  const rows = pricing.filter((p) => words.every((w) => plain(p.item).includes(w)));

  useImperativeHandle(handle, () => ({
    open() {
      const el = dialog.current;
      if (!el || el.open) return;
      el.showModal();
      // The heading, not the search field: that would bring the keyboard up over the prices.
      title.current?.focus({ preventScroll: true });
      void panel.current?.offsetHeight; // so the slide starts from below the screen
      setShown(true);
      onToggle(true);
    },
  }));

  /** Slide away, close for real, then do what comes next, so two panels are never open at once. */
  function close(then?: () => void) {
    if (closing.current) return;
    setShown(false);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closing.current = window.setTimeout(
      () => {
        closing.current = 0;
        dialog.current?.close();
        then?.();
      },
      still ? 0 : SLIDE,
    );
  }

  /** However it was closed, leave it ready for next time. The picks stay; the search starts fresh. */
  function closed() {
    setShown(false);
    setQuery("");
    onToggle(false);
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  const closeLatest = useRef(close);
  useEffect(() => {
    closeLatest.current = close;
  });
  useEffect(() => () => window.clearTimeout(closing.current), []);
  useEffect(() => onReady?.(), [onReady]);

  // Pull down to close: from the header at any time, from the list only once it is at its top.
  useEffect(() => {
    const el = panel.current;
    const list = scroller.current;
    if (!el || !list) return;
    let from: { x: number; y: number; t: number } | null = null;
    let dragging = false;
    const start = (e: TouchEvent) => {
      const inList = e.target instanceof Node && list.contains(e.target);
      const touch = e.touches[0];
      from = e.touches.length === 1 && (!inList || list.scrollTop <= 0) ? { x: touch.clientX, y: touch.clientY, t: e.timeStamp } : null;
      dragging = false;
    };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length > 1) return;
      const dx = Math.abs(e.touches[0].clientX - from.x);
      const dy = e.touches[0].clientY - from.y;
      if (!dragging) {
        if (Math.abs(dy) < 6 && dx < 6) return;
        // Up, or sideways: an ordinary scroll, so leave it alone.
        if (dy <= 0 || dx > dy) {
          from = null;
          return;
        }
        dragging = true;
        el.style.transition = "none";
      }
      if (e.cancelable) e.preventDefault();
      el.style.translate = `0 ${Math.max(0, dy)}px`;
    };
    const end = (e: TouchEvent) => {
      if (!from || !dragging) return;
      const dy = e.changedTouches[0].clientY - from.y;
      const fast = dy / Math.max(1, e.timeStamp - from.t) > 0.5;
      from = null;
      dragging = false;
      el.style.transition = "";
      void el.offsetHeight;
      if (e.type === "touchend" && (dy > 120 || (fast && dy > 40))) closeLatest.current();
      el.style.translate = "";
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, []);

  // While the on-screen keyboard is up, sit on top of it instead of behind it.
  useEffect(() => {
    const view = window.visualViewport;
    const el = dialog.current;
    if (!view || !el) return;
    const fit = () => {
      // A pinch zoom also shrinks the visual viewport; that is not a keyboard.
      const hidden = view.scale > 1.01 ? 0 : window.innerHeight - view.height - view.offsetTop;
      const keyboard = hidden > 120 ? hidden : 0;
      el.style.setProperty("--keyboard", `${keyboard}px`);
      setTyping(keyboard > 0);
    };
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      id="pricing-sheet"
      data-modal
      aria-labelledby="pricing-sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={closed}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      {/* The dimmed page. A tap on it closes the panel; the Close button is there for everyone else. */}
      <div
        aria-hidden
        data-sheet-dim
        onClick={() => close()}
        className={`absolute inset-0 bg-night/60 transition-opacity duration-300 ease-out motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`}
      />
      {/* "short" below: a phone on its side, or a computer zoomed to 200%. */}
      <div
        ref={panel}
        data-sheet-panel
        className={`absolute inset-x-0 bottom-[var(--keyboard,0px)] mx-auto flex h-[84dvh] max-h-[calc(100dvh-var(--keyboard,0px)-12px)] w-full max-w-[640px] flex-col overflow-hidden rounded-t-[24px] bg-paper shadow-[0_-20px_60px_-20px_rgba(0,32,46,0.55)] transition-[translate] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none short:h-[94dvh] ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="shrink-0 border-b border-line px-5 pb-3 short:pb-2">
          <span aria-hidden className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-ink/20" />
          <div className="short:flex short:items-center short:gap-4">
            <div className="flex items-center justify-between gap-4 short:contents">
              <h2
                ref={title}
                tabIndex={-1}
                id="pricing-sheet-title"
                className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] outline-none! short:whitespace-nowrap short:text-[20px]"
              >
                Our Prices
              </h2>
              <button
                type="button"
                aria-label="Close prices"
                onClick={() => close()}
                className={`-mr-2 grid size-12 shrink-0 place-items-center rounded-full text-ink/75 short:order-last ${focus}`}
              >
                <span className="grid size-9 place-items-center rounded-full bg-surface">
                  <Cross className="size-4" />
                </span>
              </button>
            </div>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                search.current?.blur(); // puts the keyboard away
              }}
              className="relative mt-1 short:mt-0 short:flex-1"
            >
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4 4" />
              </svg>
              <input
                ref={search}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (scroller.current) scroller.current.scrollTop = 0;
                }}
                aria-label="Search treatments"
                placeholder="Search treatments"
                autoComplete="off"
                enterKeyHint="search"
                className={`h-12 w-full appearance-none rounded-full border border-ink/25 bg-white pl-12 pr-12 text-[16px] text-ink placeholder:text-muted [&::-webkit-search-cancel-button]:hidden ${focus}`}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                  className={`absolute right-0 top-0 grid size-12 place-items-center rounded-full text-muted ${focus}`}
                >
                  <Cross className="size-3.5" />
                </button>
              )}
            </form>
          </div>
          <p role="status" className="sr-only">
            {query && `${rows.length} ${rows.length === 1 ? "treatment" : "treatments"} found`}
          </p>
        </div>

        <div ref={scroller} data-sheet-list className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          {rows.length > 0 ? (
            <PriceTable rows={rows} caption="Treatments we quote. Add treatments to build an estimate." quietHead />
          ) : (
            <p className="py-8 text-center text-[16px] text-muted">No treatments match “{query.trim()}”.</p>
          )}
          <p className="mt-5 text-[14px] leading-relaxed text-muted">{pricingDisclaimer}</p>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">{insurance}</p>
          <Link
            href="/#pricing"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              close(() => router.push("/#pricing"));
            }}
            className={`mt-2 inline-flex min-h-12 items-center text-[15px] font-medium text-primary underline underline-offset-4 ${focus}`}
          >
            View Full Pricing
          </Link>
        </div>

        {/* Out of the way while the keyboard is up, so the results have the room. */}
        <div
          className={`shrink-0 border-t border-line bg-white px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:items-center sm:gap-5 ${
            typing ? "hidden" : "sm:flex"
          }`}
        >
          <div aria-live="polite" className="min-w-0 flex-1">
            {count > 0 ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0">
                    <span className="block text-[13px] text-muted">
                      Estimated total · {count} {count === 1 ? "treatment" : "treatments"}
                    </span>
                    <span data-sheet-total className="block font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-night">
                      {raisePlus(total)}
                    </span>
                  </p>
                  <button
                    type="button"
                    aria-label="Clear estimate"
                    onClick={clearEstimate}
                    className={`-mr-3 grid h-12 shrink-0 place-items-center rounded-full px-3 text-[14px] font-medium text-muted ${focus}`}
                  >
                    Clear
                  </button>
                </div>
                <p className="text-[13px] leading-snug text-muted short:hidden">
                  Not a quote: final pricing is confirmed after the dentist evaluates your teeth.
                </p>
              </>
            ) : (
              <p className="text-[14px] leading-snug text-muted">Tap + to add up an estimated total.</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => close(() => openAppointment(count > 0 ? message : undefined))}
            className={`mt-2.5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-[16px] font-medium text-white transition-colors hover:bg-primary-hover sm:mt-0 sm:w-auto sm:shrink-0 ${focus}`}
          >
            Request Appointment
          </button>
        </div>
      </div>
    </dialog>
  );
}

"use client";

import { createContext, useContext, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";

/**
 * A panel that slides up over the page from the phone bar: the price list and the chat are both
 * one of these. The page underneath never moves, so closing it leaves the visitor where they were.
 *
 * Built on the browser's own <dialog>, like the appointment panel: it keeps keyboard focus inside,
 * closes on Escape (and the Android back gesture) and gives focus back to the button that opened it.
 */

const SLIDE = 300;
export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function Cross({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}

export type SheetHandle = { open: () => void };

/** What a sheet gives its contents: a way to close it, and whether the on-screen keyboard is up. */
const Tools = createContext<{ close: (then?: () => void) => void; typing: boolean }>({ close: () => {}, typing: false });
export const useSheet = () => useContext(Tools);

export type SheetProps = {
  /** The heading inside must be a <SheetTitle> with the same id: it names the panel and takes the focus. */
  id: string;
  /** Filled with the panel's open() once it is ready. Not called `ref`: these panels load on demand. */
  handle: Ref<SheetHandle>;
  onToggle?: (open: boolean) => void;
  /** Nearly the whole screen, for contents that need the room. */
  tall?: boolean;
  /** Called once, when the panel has loaded and can open. */
  onReady?: () => void;
  children: ReactNode;
};

/** The heading and the Close button. On a short screen their row joins the one around it. */
export function SheetTitle({ id, closeLabel, children }: { id: string; closeLabel: string; children: ReactNode }) {
  const { close } = useSheet();
  return (
    <div className="flex items-center justify-between gap-4 short:contents">
      <h2
        tabIndex={-1}
        id={`${id}-title`}
        className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] outline-none! short:whitespace-nowrap short:text-[20px]"
      >
        {children}
      </h2>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={() => close()}
        className={`-mr-2 grid size-12 shrink-0 place-items-center rounded-full text-ink/75 short:order-last ${focus}`}
      >
        <span className="grid size-9 place-items-center rounded-full bg-surface">
          <Cross className="size-4" />
        </span>
      </button>
    </div>
  );
}

export default function Sheet({ id, handle, onToggle, onReady, tall, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(0);
  const [shown, setShown] = useState(false);
  const [typing, setTyping] = useState(false);

  useImperativeHandle(handle, () => ({
    open() {
      const el = dialog.current;
      if (!el || el.open) return;
      el.showModal();
      // The heading, not a text field: that would bring the keyboard up over the contents.
      document.getElementById(`${id}-title`)?.focus({ preventScroll: true });
      void panel.current?.offsetHeight; // so the slide starts from below the screen
      setShown(true);
      onToggle?.(true);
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

  function closed() {
    // The browser may close it by itself on Escape; a slide still pending would shut it again if reopened.
    window.clearTimeout(closing.current);
    closing.current = 0;
    setShown(false);
    onToggle?.(false);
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
    if (!el) return;
    let from: { x: number; y: number; t: number } | null = null;
    let dragging = false;
    const start = (e: TouchEvent) => {
      const list = e.target instanceof Element && e.target.closest("[data-sheet-list]");
      const touch = e.touches[0];
      from = e.touches.length === 1 && (!list || list.scrollTop <= 0) ? { x: touch.clientX, y: touch.clientY, t: e.timeStamp } : null;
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
      id={id}
      data-modal
      aria-labelledby={`${id}-title`}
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
        className={`absolute inset-x-0 bottom-[var(--keyboard,0px)] mx-auto flex max-h-[calc(100dvh-var(--keyboard,0px)-12px)] w-full max-w-[640px] flex-col overflow-hidden rounded-t-[24px] bg-paper shadow-[0_-20px_60px_-20px_rgba(0,32,46,0.55)] transition-[translate] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none short:h-[94dvh] ${tall ? "h-[92dvh]" : "h-[84dvh]"} ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <Tools value={{ close, typing }}>{children}</Tools>
      </div>
    </dialog>
  );
}

/** The little bar at the top that says "pull me down". */
export function Grip() {
  return <span aria-hidden className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-ink/20" />;
}

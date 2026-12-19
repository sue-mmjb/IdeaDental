/**
 * The house expand, collapse and swap, done with the browser's own Web Animations API.
 * Same curves and timings as before (motion-tokens.ts); no animation library to download, which
 * saves slower phones the time to load and run one on every page.
 *
 * Anyone who asks their device for less motion gets the end state at once.
 */

import { bezier, delay, distance, duration } from "./motion-tokens";

const curve = (name: keyof typeof bezier) => `cubic-bezier(${bezier[name]})`;
export const EASE = { out: curve("house.out"), in: curve("house.in"), inOut: curve("house.inOut") } as const;

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ms = (seconds: number) => (still() ? 0 : seconds * 1000);
const stop = (el: Element) => el.getAnimations().forEach((a) => a.cancel());

/**
 * Open or close a panel that holds one child. The panel slides to its natural height (or to 0)
 * from wherever it is now, even mid-animation; the child rises in after a beat, or drops out.
 * When closed, the child is hidden from screen readers and the keyboard too.
 */
export function toggleHeight(panel: HTMLElement, open: boolean) {
  const content = panel.firstElementChild as HTMLElement | null;
  const from = panel.getBoundingClientRect().height;
  stop(panel);
  panel.style.height = open ? "auto" : "0px";
  const to = panel.getBoundingClientRect().height;
  panel.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: ms(open ? duration.expand : duration.collapse),
    easing: open ? EASE.out : EASE.in,
  });
  if (!content) return;
  stop(content);
  if (open) {
    content.style.visibility = "";
    content.animate(
      [
        { opacity: 0, transform: `translateY(${distance.contentShift}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: ms(duration.expand), delay: ms(delay.expandContent), easing: EASE.out, fill: "backwards" },
    );
  } else {
    const out = content.animate([{ opacity: 1 }, { opacity: 0, transform: `translateY(${-distance.contentShift}px)` }], {
      duration: ms(duration.collapse),
      easing: EASE.in,
      fill: "forwards",
    });
    out.finished.then(() => (content.style.visibility = "hidden")).catch(() => {});
  }
}

/** Fade and lift elements out; resolves when they are gone. */
export function leave(els: Iterable<Element>) {
  const runs = [...els].map((el) => {
    stop(el);
    return el.animate([{ opacity: 1 }, { opacity: 0, transform: `translateY(${-distance.contentShift}px)` }], {
      duration: ms(duration.collapse),
      easing: EASE.in,
      fill: "forwards",
    }).finished;
  });
  return Promise.all(runs).catch(() => {});
}

/** Rise elements in after a beat, one after another when `stagger` is set (in seconds). */
export function arrive(
  els: Iterable<Element>,
  { stagger = 0, shift = distance.contentShift as number, wait = delay.expandContent as number } = {},
) {
  [...els].forEach((el, i) => {
    stop(el);
    el.animate(
      [
        { opacity: 0, transform: `translateY(${shift}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: ms(duration.enter), delay: ms(wait + i * stagger), easing: EASE.out, fill: "backwards" },
    );
  });
}

/** Show a full-screen panel that starts as display:none, its items following one by one. */
export function showPanel(el: HTMLElement, items: Iterable<Element>) {
  stop(el);
  el.style.display = "flex";
  el.style.visibility = "visible";
  el.animate(
    [
      { opacity: 0, transform: "translateY(-4%)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: ms(duration.enter), easing: EASE.out },
  );
  arrive(items, { stagger: 0.04, shift: 12, wait: 0.05 });
}

/** Hide it again: fade and lift out, then take it out of the page. Does nothing if it is not shown. */
export function hidePanel(el: HTMLElement) {
  if (el.style.display !== "flex") return;
  stop(el);
  const out = el.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-4%)" }], {
    duration: ms(duration.collapse),
    easing: EASE.in,
    fill: "forwards",
  });
  out.finished
    .then(() => {
      el.style.display = "none";
      el.style.visibility = "hidden";
      out.cancel();
    })
    .catch(() => {});
}

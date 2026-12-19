"use client";

import { useSyncExternalStore } from "react";
import { pricing, priceKey, type PriceRow } from "./content";
import type { Strings } from "./strings";

/**
 * The visitor's estimate: which treatments they picked, how many of each, and the total.
 *
 * One store for the whole site, so the price list on the home page and the pricing panel behind
 * the phone bar always show the same picks. It is kept in the browser's sessionStorage: it
 * survives closing the panel and moving between pages, and is gone when the tab is closed. It is
 * never sent anywhere; it only leaves in a text message the visitor chooses to send.
 *
 * It adds up the published prices and nothing else. A price published as a range keeps its range
 * in the total ("$2,500 – $5,500+"), and an open-ended one ("From $250") keeps its "From" or plus.
 *
 * Picks are kept by the English name of the treatment (priceKey), so they stay picked when the
 * visitor switches language; the list and the message are written in the page's language.
 */

export const MAX_QTY = 9;
const KEY = "idea-dental-estimate";

/** Quantity by (English) treatment name; absent means not in the estimate. */
type Picks = Readonly<Record<string, number>>;
const NONE: Picks = {};

let picks: Picks = NONE;
let loaded = false;
const listeners = new Set<() => void>();

function read(): Picks {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return NONE;
    // Only treatments still on the list, in whole numbers the buttons could have made.
    const valid = Object.entries(saved).filter(
      ([item, n]) => pricing.some((p) => p.item === item) && Number.isInteger(n) && n > 0 && n <= MAX_QTY,
    );
    return valid.length ? Object.fromEntries(valid) : NONE;
  } catch {
    return NONE;
  }
}

function set(next: Picks) {
  picks = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the estimate still works until the page is left.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (!loaded) {
    loaded = true;
    picks = read();
  }
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Add (or with a negative number, remove) one treatment, by its priceKey. */
export function changeEstimate(item: string, by: number) {
  const n = Math.min(MAX_QTY, Math.max(0, (picks[item] ?? 0) + by));
  const next = { ...picks };
  if (n) next[item] = n;
  else delete next[item];
  set(next);
}

export const clearEstimate = () => set(NONE);

const dollars = (n: number) => "$" + n.toLocaleString("en-US");

/**
 * The lowest and highest figure in a published price ("$2,500–$5,500+" has both, "$75" has one),
 * and whether the price is open-ended ("From $250" or, in Spanish, "Desde $250"; "$5,500+").
 */
function parsePrice(price: string) {
  const figures = [...price.matchAll(/\$([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
  const min = figures[0] ?? 0;
  return { min, max: figures.at(-1) ?? min, open: /from|desde|\+/i.test(price) };
}

function summarise(qty: Picks, rows: PriceRow[], words: Strings["estimate"]) {
  const n = (r: PriceRow) => qty[priceKey(r)] ?? 0;
  const picked = rows.filter(n);
  const low = picked.reduce((sum, r) => sum + parsePrice(r.price).min * n(r), 0);
  const high = picked.reduce((sum, r) => sum + parsePrice(r.price).max * n(r), 0);
  const open = picked.some((r) => parsePrice(r.price).open);
  // A range when any price is one; otherwise one figure, led by "From" when a price is open-ended.
  const total = high > low ? `${dollars(low)} – ${dollars(high)}${open ? "+" : ""}` : (open ? words.from : "") + dollars(low);
  const list = picked.map((r) => (n(r) > 1 ? `${n(r)} × ${r.item}` : r.item)).join(", ");
  return {
    qty,
    /** How many different treatments are picked. */
    count: picked.length,
    total,
    list,
    message: words.message(list, total.toLowerCase()),
  };
}

/** The estimate, written with `rows` (the price list in the page's language) and its `words`. */
export function useEstimate(rows: PriceRow[], words: Strings["estimate"]) {
  const qty = useSyncExternalStore(
    subscribe,
    () => picks,
    () => NONE,
  );
  return summarise(qty, rows, words);
}

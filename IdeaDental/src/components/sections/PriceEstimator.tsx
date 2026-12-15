"use client";

import { useState } from "react";
import type { PriceRow } from "@/lib/content";
import { raisePlus } from "../ui";

/**
 * The price list with an estimate builder: a visitor adds the treatments they have in mind and
 * sees them added up, then can text that list to the office.
 *
 * It only adds up the prices the practice already publishes. No AI, no new figures, nothing is
 * sent anywhere: "Text this list" opens the visitor's own messages app with the list filled in.
 * The table itself is unchanged for anyone who never taps a plus, and the summary under it takes
 * no room until something is added, so the page is no longer by default.
 *
 * Wording stays inside what the client has approved: it is an estimate from the published list,
 * and "final pricing is confirmed after the dentist evaluates your teeth".
 *
 * A price published as a range keeps its range in the total: braces at "$2,500–$5,500+" read
 * "$2,500 – $5,500+" in the estimate, not just the lower figure.
 */

const MAX_QTY = 9;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const dollars = (n: number) => "$" + n.toLocaleString("en-US");

/**
 * The lowest and highest figure in a published price ("$2,500–$5,500+" has both, "$75" has one),
 * and whether the price is open-ended ("From $250", "$5,500+").
 */
function parsePrice(price: string) {
  const figures = [...price.matchAll(/\$([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
  const min = figures[0] ?? 0;
  return { min, max: figures.at(-1) ?? min, open: /from|\+/i.test(price) };
}

function Sign({ minus = false }: { minus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M3 8h10" />
      {!minus && <path d="M8 3v10" />}
    </svg>
  );
}

export default function PriceEstimator({ rows, smsHref }: { rows: PriceRow[]; smsHref: string }) {
  /** Quantity by treatment name; absent means not in the estimate. */
  const [qty, setQty] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);

  const picked = rows.filter((r) => qty[r.item]);
  const low = picked.reduce((sum, r) => sum + parsePrice(r.price).min * qty[r.item], 0);
  const high = picked.reduce((sum, r) => sum + parsePrice(r.price).max * qty[r.item], 0);
  const open = picked.some((r) => parsePrice(r.price).open);
  // A range when any price is one; otherwise one figure, led by "From" when a price is open-ended.
  const totalText = high > low ? `${dollars(low)} – ${dollars(high)}${open ? "+" : ""}` : (open ? "From " : "") + dollars(low);
  const list = picked.map((r) => (qty[r.item] > 1 ? `${qty[r.item]} × ${r.item}` : r.item)).join(", ");
  const message = `Hi Idea Dental, I'd like to request an appointment. I'm interested in: ${list}. Website estimate: ${totalText.toLowerCase()}.`;

  function change(item: string, by: number) {
    setCopied(false);
    setQty((q) => {
      const n = Math.min(MAX_QTY, Math.max(0, (q[item] ?? 0) + by));
      const next = { ...q };
      if (n) next[item] = n;
      else delete next[item];
      return next;
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      // No clipboard access (old browser or blocked): the text button still works.
    }
  }

  return (
    <div data-reveal>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Treatments we quote. Add treatments to build an estimate.</caption>
        <thead>
          <tr className="border-b border-ink/80 text-[13px] uppercase tracking-[0.08em] text-muted">
            <th scope="col" className="py-2 pr-4 font-medium md:py-4">
              Treatment
            </th>
            <th scope="col" className="py-2 text-right font-medium md:py-4">
              Price
            </th>
            <th scope="col" className="w-9 py-2 text-right font-medium md:w-[108px] md:py-4">
              <span className="md:hidden">Add</span>
              <span className="hidden md:inline">Estimate</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const n = qty[p.item] ?? 0;
            return (
              <tr key={p.item} className={`border-b border-line transition-colors ${n ? "bg-primary/[0.06]" : ""}`}>
                <th scope="row" className="py-2 pr-4 font-display text-[clamp(14px,1.3vw,19px)] font-medium tracking-[-0.01em] md:py-3">
                  {p.item}
                  {p.note && <span className="mt-1 block font-sans text-[13px] font-normal text-muted">{p.note}</span>}
                  {n > 0 && (
                    <span className="mt-1 block font-sans text-[13px] font-normal tracking-normal text-primary md:hidden">
                      {n} in estimate ·{" "}
                      <button
                        type="button"
                        aria-label={`Remove one ${p.item}`}
                        onClick={() => change(p.item, -1)}
                        className={`underline underline-offset-2 ${focus}`}
                      >
                        Remove one
                      </button>
                    </span>
                  )}
                </th>
                <td className="whitespace-nowrap py-2 text-right font-display text-[clamp(14px,1.3vw,19px)] font-semibold text-ink md:py-3">
                  {raisePlus(p.price)}
                </td>
                <td className="py-0.5 text-right align-middle md:py-2">
                  {/* From md: a stepper once the row is in the estimate. */}
                  {n > 0 && (
                    <span className="hidden items-center rounded-full bg-primary text-white md:inline-flex">
                      <button
                        type="button"
                        aria-label={`Remove one ${p.item}`}
                        onClick={() => change(p.item, -1)}
                        className={`grid size-8 place-items-center rounded-full transition-colors hover:bg-primary-hover ${focus}`}
                      >
                        <Sign minus />
                      </button>
                      <span className="min-w-4 text-center text-[13px] font-semibold tabular-nums" aria-label={`${n} in estimate`}>
                        {n}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add another ${p.item}`}
                        disabled={n >= MAX_QTY}
                        onClick={() => change(p.item, 1)}
                        className={`grid size-8 place-items-center rounded-full transition-colors hover:bg-primary-hover disabled:opacity-40 ${focus}`}
                      >
                        <Sign />
                      </button>
                    </span>
                  )}
                  {/* The plus: always on phones (the count and "remove one" sit under the name there, so
                      the column stays narrow and names do not wrap); from md only until the row is added.
                      The before: box widens the touch target without making the row taller. */}
                  <button
                    type="button"
                    aria-label={n ? `Add another ${p.item}` : `Add ${p.item} to estimate`}
                    disabled={n >= MAX_QTY}
                    onClick={() => change(p.item, 1)}
                    className={`relative inline-grid size-7 place-items-center rounded-full border transition-colors before:absolute before:-inset-1.5 disabled:opacity-40 md:size-8 ${
                      n
                        ? "border-primary bg-primary text-white md:hidden"
                        : "border-ink/25 text-ink/70 hover:border-primary hover:bg-primary hover:text-white"
                    } ${focus}`}
                  >
                    <Sign />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Always in the page so screen readers hear the total change; takes no room while empty. */}
      <div aria-live="polite">
        {picked.length > 0 && (
          <div className="mt-4 rounded-card bg-surface p-4 md:mt-5 md:flex md:items-end md:justify-between md:gap-6 md:p-6">
            <div className="min-w-0">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Your estimate</p>
              <p className="mt-1 font-display text-[clamp(26px,2.6vw,38px)] font-semibold leading-none tracking-[-0.03em] text-night">
                {raisePlus(totalText)}
              </p>
              <p className="mt-2 text-[14px] leading-snug text-ink">{list}</p>
              <p className="mt-2 max-w-[52ch] text-[12px] leading-relaxed text-muted md:text-[13px]">
                Added up from the prices above. Not a quote: final pricing is confirmed after the dentist evaluates your
                teeth.
              </p>
            </div>
            <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2 md:mt-0 md:flex-col md:items-stretch">
              <a
                href={`${smsHref}?&body=${encodeURIComponent(message)}`}
                className={`inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-primary-hover ${focus}`}
              >
                Text this list
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copy}
                  className={`flex-1 rounded-full border border-ink/25 px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-primary hover:text-primary ${focus}`}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQty({});
                    setCopied(false);
                  }}
                  className={`flex-1 rounded-full px-4 py-2 text-[13px] font-medium text-muted transition-colors hover:text-ink ${focus}`}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

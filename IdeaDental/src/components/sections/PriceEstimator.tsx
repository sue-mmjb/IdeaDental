"use client";

import { useState } from "react";
import type { PriceRow } from "@/lib/content";
import { clearEstimate, useEstimate } from "@/lib/estimate";
import { raisePlus } from "../ui";
import PriceTable from "./PriceTable";

/**
 * The price list with an estimate builder: a visitor adds the treatments they have in mind and
 * sees them added up, then can text that list to the office.
 *
 * It only adds up the prices the practice already publishes (lib/estimate.ts, shared with the
 * pricing panel behind the phone bar). No AI, no new figures, nothing is sent anywhere: "Text this
 * list" opens the visitor's own messages app with the list filled in. The summary under the table
 * takes no room until something is added, so the page is no longer by default.
 *
 * Wording stays inside what the client has approved: it is an estimate from the published list,
 * and "final pricing is confirmed after the dentist evaluates your teeth".
 */

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function PriceEstimator({ rows, smsHref }: { rows: PriceRow[]; smsHref: string }) {
  const { count, total, list, message } = useEstimate();
  /** The message last copied: the button says "Copied" until the list changes. */
  const [copied, setCopied] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(message);
    } catch {
      // No clipboard access (old browser or blocked): the text button still works.
    }
  }

  return (
    <div data-reveal>
      <PriceTable rows={rows} caption="Treatments we quote. Add treatments to build an estimate." />

      {/* Always in the page so screen readers hear the total change; takes no room while empty. */}
      <div aria-live="polite">
        {count > 0 && (
          <div className="mt-4 rounded-card bg-surface p-4 md:mt-5 md:flex md:items-end md:justify-between md:gap-6 md:p-6">
            <div className="min-w-0">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Your estimate</p>
              <p className="mt-1 font-display text-[clamp(26px,2.6vw,38px)] font-semibold leading-none tracking-[-0.03em] text-night">
                {raisePlus(total)}
              </p>
              <p className="mt-2 text-[15px] leading-snug text-ink md:text-[14px]">{list}</p>
              <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-muted">
                Added up from the prices above. Not a quote: final pricing is confirmed after the dentist evaluates your
                teeth.
              </p>
            </div>
            <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2 md:mt-0 md:flex-col md:items-stretch">
              <a
                href={`${smsHref}?&body=${encodeURIComponent(message)}`}
                className={`inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-primary-hover max-md:min-h-12 max-md:text-[15px] ${focus}`}
              >
                Text this list
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copy}
                  className={`flex-1 rounded-full border border-ink/25 px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-primary hover:text-primary max-md:min-h-12 max-md:text-[14px] ${focus}`}
                >
                  {copied === message ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={clearEstimate}
                  className={`flex-1 rounded-full px-4 py-2 text-[13px] font-medium text-muted transition-colors hover:text-ink max-md:min-h-12 max-md:text-[14px] ${focus}`}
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

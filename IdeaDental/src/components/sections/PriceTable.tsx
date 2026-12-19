"use client";

import { priceKey, type PriceRow } from "@/lib/content";
import { changeEstimate, MAX_QTY, useEstimate } from "@/lib/estimate";
import { raisePlus } from "../ui";
import { useStrings } from "../LangProvider";

/**
 * The price list itself, with a plus on each row to add it to the estimate. Used twice: in the
 * Pricing section and in the pricing panel behind the phone bar. Both read and change the same
 * estimate (lib/estimate.ts), so they can never disagree.
 *
 * On phones each row is laid out on its own, so one long price ("$2,500–$5,500+") does not squeeze
 * every other treatment's name; the prices still line up on the right. The roles are written out
 * because browsers may drop a table's meaning once its rows are laid out as boxes.
 */

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function Sign({ minus = false }: { minus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M3 8h10" />
      {!minus && <path d="M8 3v10" />}
    </svg>
  );
}

type Props = {
  rows: PriceRow[];
  caption: string;
  /** Keep the column titles for screen readers only. */
  quietHead?: boolean;
};

export default function PriceTable({ rows, caption, quietHead = false }: Props) {
  const words = useStrings();
  const t = words.priceTable;
  const { qty } = useEstimate(rows, words.estimate);
  const type = "font-display text-[16px] tracking-[-0.01em] max-md:leading-snug md:text-[clamp(16px,1.3vw,19px)]";
  return (
    <table role="table" className="block w-full border-collapse text-left md:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className={quietHead ? "sr-only" : "block md:table-header-group"}>
        <tr role="row" className="flex items-center border-b border-ink/80 text-[13px] uppercase tracking-[0.08em] text-muted md:table-row">
          <th role="columnheader" scope="col" className="min-w-0 flex-1 py-2 pr-4 font-medium md:py-4">
            {t.treatment}
          </th>
          <th role="columnheader" scope="col" className="py-2 text-right font-medium md:py-4">
            {t.price}
          </th>
          <th role="columnheader" scope="col" className="w-12 py-2 text-right font-medium md:w-[108px] md:py-4">
            <span className="md:hidden">{t.add}</span>
            <span className="hidden md:inline">{t.estimate}</span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group">
        {rows.map((p) => {
          const key = priceKey(p);
          const n = qty[key] ?? 0;
          return (
            <tr
              key={key}
              role="row"
              className={`-mx-3 flex flex-wrap items-center border-b border-line px-3 transition-colors md:table-row ${
                n ? "bg-primary/[0.07] max-md:shadow-[inset_3px_0_0_var(--color-primary)]" : ""
              }`}
            >
              <th role="rowheader" scope="row" className={`min-w-0 flex-1 py-2.5 pr-3 font-medium md:py-3 md:pr-4 ${type}`}>
                {p.item}
                {p.note && (
                  <span className="mt-0.5 block font-sans text-[14px] font-normal tracking-normal text-muted md:mt-1 md:text-[13px]">{p.note}</span>
                )}
              </th>
              <td role="cell" className={`whitespace-nowrap py-2.5 text-right font-semibold text-ink md:py-3 ${type}`}>
                {raisePlus(p.price)}
              </td>
              <td role="cell" className="w-12 text-right align-middle md:w-auto md:py-2">
                {/* From md: a stepper once the row is in the estimate. */}
                {n > 0 && (
                  <span className="hidden items-center rounded-full bg-primary text-white md:inline-flex">
                    <button
                      type="button"
                      aria-label={t.removeOne(p.item)}
                      onClick={() => changeEstimate(key, -1)}
                      className={`grid size-8 place-items-center max-lg:size-11 rounded-full transition-colors hover:bg-primary-hover ${focus}`}
                    >
                      <Sign minus />
                    </button>
                    <span className="min-w-4 text-center text-[13px] font-semibold tabular-nums" aria-label={t.inEstimate(n)}>
                      {n}
                    </span>
                    <button
                      type="button"
                      aria-label={t.addAnother(p.item)}
                      disabled={n >= MAX_QTY}
                      onClick={() => changeEstimate(key, 1)}
                      className={`grid size-8 place-items-center max-lg:size-11 rounded-full transition-colors hover:bg-primary-hover disabled:opacity-40 ${focus}`}
                    >
                      <Sign />
                    </button>
                  </span>
                )}
                {/* The plus: always on phones, where the count and "Remove" sit on a line of their own;
                    from md only until the row is added. The before: box makes it a 48px target
                    without making the circle, or the row, any larger. */}
                <button
                  type="button"
                  aria-label={n ? t.addAnother(p.item) : t.addTo(p.item)}
                  disabled={n >= MAX_QTY}
                  onClick={() => changeEstimate(key, 1)}
                  className={`relative inline-grid size-9 place-items-center rounded-full border align-middle transition-colors before:absolute before:-inset-[7px] disabled:opacity-40 md:size-8 ${
                    n
                      ? "border-primary bg-primary text-white md:hidden"
                      : "border-ink/30 text-ink/75 md:hover:border-primary md:hover:bg-primary md:hover:text-white"
                  } ${focus}`}
                >
                  <Sign />
                </button>
              </td>
              {n > 0 && (
                <td role="cell" className="flex basis-full items-center justify-between pb-2.5 md:hidden">
                  <span className="flex items-center gap-1.5 text-[14px] font-medium text-primary-hover">
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                    {t.inEstimate(n)}
                  </span>
                  <button
                    type="button"
                    aria-label={t.removeOne(p.item)}
                    onClick={() => changeEstimate(key, -1)}
                    className={`relative inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/25 bg-paper px-4 text-[14px] font-medium text-ink before:absolute before:-inset-x-1 before:-inset-y-1.5 ${focus}`}
                  >
                    <Sign minus /> {t.remove}
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

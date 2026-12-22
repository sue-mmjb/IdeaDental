"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { openAppointment } from "@/lib/appointment";
import { clearEstimate, useEstimate } from "@/lib/estimate";
import { localize } from "@/lib/i18n";
import { raisePlus } from "../ui";
import { useShared, useStrings } from "../LangProvider";
import PriceTable from "./PriceTable";
import Sheet, { Cross, focus, Grip, SheetTitle, useSheet, type SheetProps } from "./Sheet";

/**
 * The price list as a panel that slides up over the page, behind the Pricing button of the phone
 * bar. The page underneath never moves, so closing it leaves the visitor where they were.
 *
 * It shows the same list, the same picks and the same total as the Pricing section (PriceTable and
 * lib/estimate.ts); nothing about prices is written here.
 */

/**
 * "Crown & abutment" is found by "crown and", and extra spaces, capitals or accents never matter:
 * "extraccion" finds "Extracción".
 */
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const ID = "pricing-sheet";

export default function PricingSheet({ onToggle, ...sheet }: Pick<SheetProps, "handle" | "onReady" | "onToggle">) {
  // However it was closed, it is fresh for next time: no search, and back at the top. The picks stay.
  const [visit, setVisit] = useState(0);
  return (
    <Sheet
      id={ID}
      {...sheet}
      onToggle={(open) => {
        onToggle?.(open);
        if (!open) setVisit((n) => n + 1);
      }}
    >
      <Prices key={visit} />
    </Sheet>
  );
}

function Prices() {
  const { close, typing } = useSheet();
  const scroller = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { lang, pricing, pricingDisclaimer, insurance } = useShared();
  const text = useStrings();
  const t = text.sheet;
  const { count, total, message } = useEstimate(pricing, text.estimate);
  const router = useRouter();
  const fullPricing = localize("/#pricing", lang);

  const words = plain(query).split(" ").filter(Boolean);
  const rows = pricing.filter((p) => words.every((w) => plain(p.item).includes(w)));

  return (
    <>
      <div className="shrink-0 border-b border-line px-5 pb-3 short:pb-2">
        <Grip />
        <div className="short:flex short:items-center short:gap-4">
          <SheetTitle id={ID} closeLabel={t.close}>
            {t.title}
          </SheetTitle>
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
              aria-label={t.search}
              placeholder={t.search}
              autoComplete="off"
              enterKeyHint="search"
              className={`h-12 w-full appearance-none rounded-full border border-ink/25 bg-white pl-12 pr-12 text-[16px] text-ink placeholder:text-muted [&::-webkit-search-cancel-button]:hidden ${focus}`}
            />
            {query && (
              <button
                type="button"
                aria-label={t.clearSearch}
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
          {query && t.found(rows.length)}
        </p>
      </div>

      <div ref={scroller} data-sheet-list className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
        {rows.length > 0 ? (
          <PriceTable rows={rows} caption={text.pricing.caption} quietHead />
        ) : (
          <p className="py-8 text-center text-[16px] text-muted">{t.noMatch(query.trim())}</p>
        )}
        <p className="mt-5 text-[14px] leading-relaxed text-muted">{pricingDisclaimer}</p>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{insurance}</p>
        <Link
          href={fullPricing}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            close(() => router.push(fullPricing));
          }}
          className={`mt-2 inline-flex min-h-12 items-center text-[15px] font-medium text-primary underline underline-offset-4 ${focus}`}
        >
          {t.full}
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
                  <span className="block text-[13px] text-muted">{t.total(count)}</span>
                  <span data-sheet-total className="block font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-night">
                    {raisePlus(total)}
                  </span>
                </p>
                <button
                  type="button"
                  aria-label={t.clearEstimate}
                  onClick={clearEstimate}
                  className={`-mr-3 grid h-12 shrink-0 place-items-center rounded-full px-3 text-[14px] font-medium text-muted ${focus}`}
                >
                  {t.clear}
                </button>
              </div>
              <p className="text-[13px] leading-snug text-muted short:hidden">{t.notAQuote}</p>
          </>
        ) : (
          <p className="text-[14px] leading-snug text-muted">{t.tapPlus}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => close(() => openAppointment(count > 0 ? message : undefined))}
        className={`mt-2.5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-[16px] font-medium text-white transition-colors hover:bg-primary-hover sm:mt-0 sm:w-auto sm:shrink-0 ${focus}`}
      >
        {t.request}
      </button>
    </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { whyUs } from "@/lib/content";
import { CalendarCheck, Family, PriceTag, ScanTooth, SpeechBubbles } from "../icons";
import { SnapControls, useSnapTrack } from "../SnapCarousel";

/** One line icon per reason, in the order of `whyUs.reasons`. */
const icons = [PriceTag, SpeechBubbles, ScanTooth, CalendarCheck, Family];

// The page's side margin (the same value as `container-x`), so the row of cards can run to the
// screen edge on a phone and still line up with the heading above it.
const bleed =
  "[margin-inline:calc(-1*clamp(20px,5.5vw,88px))] [padding-inline:clamp(20px,5.5vw,88px)] [scroll-padding-inline:clamp(20px,5.5vw,88px)]";

/**
 * The five reasons as cards.
 *
 * Phones: one row that is swiped sideways. Each card takes most of the screen, with the edge of
 * the next one showing, and dots and arrows sit underneath. Every card is as tall as the tallest,
 * so no description is cut short. Nothing moves by itself.
 * Tablets: two per row, the fifth centred. Desktop: three, then two centred underneath.
 */
export default function WhyUsCards() {
  const [shown, setShown] = useState(0);
  const { ref, go } = useSnapTrack<HTMLUListElement>(setShown);
  const count = whyUs.reasons.length;

  return (
    <div data-reveal className="mt-8 md:mt-12">
      <ul
        ref={ref}
        role="list"
        className={`no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain py-2 ${bleed} md:grid md:auto-rows-fr md:grid-cols-4 md:gap-5 md:overflow-visible md:py-0 md:[margin-inline:0] md:[padding-inline:0] lg:grid-cols-6 lg:gap-6`}
      >
        {whyUs.reasons.map((reason, i) => {
          const Icon = icons[i];
          // The last row is centred: the fifth card on tablets, the fourth and fifth on desktop.
          const place = i === 4 ? "md:col-start-2 lg:col-start-auto" : i === 3 ? "lg:col-start-2" : "";
          return (
            <li key={reason.title} className={`flex w-[85vw] shrink-0 snap-start md:col-span-2 md:w-auto ${place}`}>
              <article className="flex w-full flex-col rounded-[18px] border border-brand/20 bg-white p-6 shadow-[0_1px_2px_rgb(15_42_51/0.04),0_10px_28px_-18px_rgb(15_42_51/0.22)] transition-[translate,box-shadow,border-color] duration-300 ease-out md:p-7 md:hover:-translate-y-1 md:hover:border-brand/45 md:hover:shadow-[0_2px_4px_rgb(15_42_51/0.05),0_20px_38px_-20px_rgb(0_123_176/0.4)] motion-reduce:transition-none motion-reduce:md:hover:translate-y-0">
                <span className="grid size-14 place-items-center rounded-full bg-brand/12 text-primary">
                  <Icon className="size-7" />
                </span>
                <h3 className="mt-5 font-display text-[19px] font-bold tracking-[-0.015em] text-ink md:text-[20px]">{reason.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{reason.body}</p>
              </article>
            </li>
          );
        })}
      </ul>
      <SnapControls count={count} shown={shown} go={go} name="reason" className="mt-2 md:hidden" />
    </div>
  );
}

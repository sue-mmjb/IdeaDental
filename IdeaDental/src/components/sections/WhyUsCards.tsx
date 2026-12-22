import type { CSSProperties } from "react";
import type { whyUs } from "@/lib/content";
import { CalendarCheck, Family, PriceTag, ScanTooth, SpeechBubbles } from "../icons";

/** One line icon per reason, in the order of `whyUs.reasons`. */
const icons = [PriceTag, SpeechBubbles, ScanTooth, CalendarCheck, Family];

/**
 * The five reasons.
 *
 * Phones: all five in one card, as short rows with the icon on the left, so they are seen together
 * on one screen with nothing to swipe (Dr. Vu, 2026-12-16).
 * Tablets: a card each, two per row, the fifth centred. Desktop: three, then two centred underneath.
 */
export default function WhyUsCards({ reasons }: { reasons: typeof whyUs.reasons }) {
  return (
    <ul
      role="list"
      data-reveal
      className="mt-5 divide-y divide-line rounded-[18px] border border-brand/20 bg-white px-3.5 shadow-[0_1px_2px_rgb(15_42_51/0.04),0_10px_28px_-18px_rgb(15_42_51/0.22)] md:mt-12 md:grid md:auto-rows-fr md:grid-cols-4 md:gap-5 md:divide-y-0 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:shadow-none md:[--rise:0px] lg:grid-cols-6 lg:gap-6"
    >
      {reasons.map((reason, i) => {
        const Icon = icons[i];
        // The last row is centred: the fifth card on tablets, the fourth and fifth on desktop.
        const place = i === 4 ? "md:col-start-2 lg:col-start-auto" : i === 3 ? "lg:col-start-2" : "";
        return (
          <li
            key={reason.title}
            data-tile="wide"
            style={{ "--c2": i % 2, "--c3": i % 3, "--s2": [-1, 1, -1, 1, 0][i], "--s3": [-1, 0, 1, -1, 1][i] } as CSSProperties}
            className={`flex gap-3 py-2.5 [--n:var(--c2)] [--side:var(--s2)] md:col-span-2 md:[--far:calc(150px+var(--n)*80px)] md:flex-col md:gap-5 md:rounded-[18px] md:border md:border-brand/20 md:bg-white md:p-7 md:shadow-[0_1px_2px_rgb(15_42_51/0.04),0_10px_28px_-18px_rgb(15_42_51/0.22)] md:transition-[translate,box-shadow,border-color] md:duration-300 md:ease-out md:hover:-translate-y-1 md:hover:border-brand/45 md:hover:shadow-[0_2px_4px_rgb(15_42_51/0.05),0_20px_38px_-20px_rgb(0_123_176/0.4)] motion-reduce:transition-none motion-reduce:md:hover:translate-y-0 lg:[--n:var(--c3)] lg:[--side:var(--s3)] ${place}`}
          >
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand/12 text-primary md:mt-0 md:size-14">
              <Icon className="size-5 md:size-7" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-bold tracking-[-0.015em] text-ink md:text-[20px]">{reason.title}</h3>
              <p className="mt-0.5 text-[13.5px] leading-[1.4] text-muted md:mt-2 md:text-[15px] md:leading-relaxed">{reason.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

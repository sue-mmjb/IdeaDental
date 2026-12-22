import type { CSSProperties } from "react";
import type { whyUs } from "@/lib/content";
import { CalendarCheck, Family, PriceTag, ScanTooth, SpeechBubbles } from "../icons";

/** One line icon per reason, in the order of `whyUs.reasons`. */
const icons = [PriceTag, SpeechBubbles, ScanTooth, CalendarCheck, Family];

/**
 * The five reasons, parted by fine lines instead of boxes. They follow the heading in its grid
 * (WhyUs.tsx), so with it they fill two by three cells on tablets and three by two on computers.
 *
 * Phones: short rows with the icon on the left, so all five are seen together on one screen with
 * nothing to swipe (Dr. Vu, 2026-12-16).
 */
const TWO = ["md:border-l md:pl-8", "md:border-t md:pr-8", "md:border-t md:border-l md:pl-8", "md:border-t md:pr-8", "md:border-t md:border-l md:pl-8"];
const THREE = ["lg:border-l lg:px-8", "lg:border-t-0 lg:border-l lg:pl-8 lg:pr-0", "lg:border-t lg:border-l-0 lg:pl-0 lg:pr-8", "lg:border-l lg:px-8", "lg:pl-8"];

export default function WhyUsCards({ reasons }: { reasons: typeof whyUs.reasons }) {
  return (
    <ul role="list" data-reveal="phone" className="mt-5 divide-y divide-white/15 border-t border-white/15 md:contents">
      {reasons.map((reason, i) => {
        const Icon = icons[i];
        return (
          <li
            key={reason.title}
            data-tile="wide"
            style={{ "--s2": [1, -1, 1, -1, 1][i], "--s3": [0, 1, -1, 0, 1][i] } as CSSProperties}
            className={`flex gap-3.5 py-3 [--side:var(--s2)] md:flex-col md:gap-4 md:border-0 md:border-solid md:border-white/15 lg:[--side:var(--s3)] ${i ? "md:py-9" : "md:pt-0 md:pb-9"} ${i === 1 ? "lg:pt-0" : ""} ${TWO[i]} ${THREE[i]}`}
          >
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/8 text-[#bfe4f5] md:mt-0 md:size-13">
              <Icon className="size-5 md:size-6" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-bold tracking-[-0.015em] md:text-[20px]">{reason.title}</h3>
              <p className="mt-0.5 text-[13.5px] leading-[1.4] text-white/80 md:mt-2 md:text-[15px] md:leading-relaxed">{reason.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

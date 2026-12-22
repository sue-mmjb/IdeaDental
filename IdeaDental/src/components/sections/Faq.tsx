"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { faqs } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { toggleHeight } from "@/lib/motion";
import { Eyebrow, Heading, raisePlus } from "../ui";
import { Chevron } from "../icons";
import FrostGlow from "../FrostGlow";
import AskIdeaDental from "./AskIdeaDental";
import { useShared, useStrings } from "../LangProvider";

const INITIAL_OPEN = 0;

type Props = {
  /** Homepage: the questions beside the assistant, with a link to the full list. */
  compact?: boolean;
  /** The questions to show, in the page's language: all of them, or the page's own few. */
  items: typeof faqs;
  /** The frosted glow behind the list: for the FAQ page, where this section is the page. */
  wave?: boolean;
  /** Heading above the list when not compact. */
  title?: string;
};

export default function Faq({ compact = false, items, title, wave = false }: Props) {
  const { lang } = useShared();
  const t = useStrings().faq;
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(INITIAL_OPEN);

  // House expand/collapse (services-motion/analysis/transitions.md §B): the outgoing item
  // collapses faster so it's out of the way; the incoming one expands and its text waits a beat.
  const toggle = (i: number) => {
    const next = open === i ? null : i;
    root.current?.querySelectorAll<HTMLElement>("[data-faq-panel]").forEach((panel, idx) => {
      if (idx === next && idx !== open) toggleHeight(panel, true);
      else if (idx === open && idx !== next) toggleHeight(panel, false);
    });
    setOpen(next);
  };

  const list = (
    <ul>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <li key={f.q} data-reveal className="border-b border-line">
            <h3>
              <button
                id={`faq-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => toggle(i)}
                className={`flex w-full items-center justify-between gap-6 px-3 py-4 text-left font-display text-[clamp(16px,1.3vw,19px)] font-medium tracking-[-0.01em] transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary md:py-5 ${
                  isOpen ? "text-ink" : "text-ink/70"
                }`}
              >
                {f.q}
                <span data-faq-icon className={`shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${isOpen ? "rotate-180 text-primary" : ""}`}>
                  <Chevron dir="down" className="size-5" />
                </span>
              </button>
            </h3>
            {/* Height is owned by lib/motion after mount; the style value never changes so React won't reset it. */}
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-btn-${i}`}
              data-faq-panel
              className="overflow-hidden"
              style={{ height: i === INITIAL_OPEN ? "auto" : 0 }}
            >
              <p className="max-w-[62ch] px-3 pb-5 text-[15px] leading-relaxed text-muted">{raisePlus(f.a)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );

  if (!compact) {
    return (
      <section id="faq" ref={root} className="relative isolate bg-paper py-10 md:py-20">
        {wave && <FrostGlow />}
        <div className="container-x">
          <div className="mx-auto max-w-[820px]">
            {title && (
              <Heading data-reveal className="mb-8 text-[clamp(26px,2.8vw,40px)]">
                {title}
              </Heading>
            )}
            {list}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="faq" ref={root} className="bg-paper py-10 md:py-20">
      <div className="container-x">
        <div className="grid gap-5 md:grid-cols-2 md:items-end md:gap-10 lg:gap-14">
          <div data-reveal>
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <Heading className="mt-4">
              {t.heading[0]}
              <br />
              {t.heading[1]}
            </Heading>
          </div>
          <p data-reveal className="max-w-[46ch] text-[15px] leading-relaxed text-muted md:mb-2">
            {t.intro}
          </p>
        </div>

        <div className="mt-10 grid items-start gap-10 md:mt-12 md:grid-cols-2 lg:gap-14">
          <div>
            {list}
            <div data-reveal className="mt-8">
              <Link
                href={localize("/faq", lang)}
                data-hover-scale
                className="group inline-flex items-center gap-4 rounded-full border border-ink/70 py-1 pl-6 pr-1 text-[15px] font-medium text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.more}
                <span className="grid size-10 place-items-center rounded-full bg-primary text-white">
                  <Chevron dir="right" className="size-4" />
                </span>
              </Link>
            </div>
          </div>

          <div>
            <p data-reveal className="font-display text-[19px] font-semibold tracking-[-0.01em]">
              {t.askTitle}
            </p>
            <p data-reveal className="mt-2 text-[15px] leading-relaxed text-muted">
              {t.askBody}
            </p>
            <div className="mt-6">
              <AskIdeaDental />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

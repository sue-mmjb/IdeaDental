"use client";

import { useRef, useState } from "react";
import type { reviewSummary as englishSummary, testimonials as englishTestimonials } from "@/lib/content";
import { arrive, leave } from "@/lib/motion";
import { Eyebrow, NavArrow } from "../ui";
import { Quote } from "../icons";
import { useStrings } from "../LangProvider";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .replace(/[^A-Z]/gi, "")
    .slice(0, 2);

type Props = { testimonials: typeof englishTestimonials; reviewSummary: typeof englishSummary };

/** The reviews come from the page, in its language. */
export default function Testimonials({ testimonials, reviewSummary }: Props) {
  const words = useStrings().reviews;
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const t = testimonials[index];


  // House swap: outgoing quote collapses on ease.in, incoming expands on ease.out after a beat.
  const go = async (dir: 1 | -1) => {
    await leave(root.current?.querySelectorAll("[data-quote]") ?? []);
    setIndex((i) => (i + dir + testimonials.length) % testimonials.length);
    requestAnimationFrame(() => arrive(root.current?.querySelectorAll("[data-quote]") ?? []));
  };

  return (
    <section
      ref={root}
      aria-roledescription={words.carousel}
      aria-label={words.region}
      className="bg-surface py-10 md:py-20"
    >
      <div className="container-x grid gap-8 md:grid-cols-[1fr_auto_1.15fr] md:gap-10 lg:gap-16">
        <div className="flex flex-col justify-between gap-6 md:gap-10">
          <div data-reveal>
            <Eyebrow>{words.eyebrow}</Eyebrow>
            <p className="mt-3 font-display text-[clamp(17px,1.9vw,28px)] font-medium leading-[1.3] tracking-[-0.02em] text-ink/75 md:max-w-[26ch]">
              {words.intro}
            </p>
            <p className="mt-4 flex items-baseline gap-3 md:mt-6">
              <span className="font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[34px]">
                {reviewSummary.rating}
              </span>
              <span aria-hidden className="text-[15px] tracking-[0.1em] text-accent">
                ★★★★★
              </span>
              <span className="text-[14px] text-muted">{reviewSummary.count}</span>
            </p>
          </div>
          <div data-reveal className="hidden items-center gap-3 md:flex">
            <NavArrow dir="left" active={false} aria-label={words.previous} onClick={() => go(-1)} />
            <NavArrow dir="right" active aria-label={words.next} onClick={() => go(1)} />
            <p className="ml-3 text-[13px] tabular-nums text-muted" aria-live="polite">
              {index + 1} / {testimonials.length}
            </p>
          </div>
        </div>

        <div data-float className="hidden md:block">
          <Quote className="h-16 w-20 text-primary/25" />
        </div>

        <figure data-reveal className="md:[--rise:240px] md:[--slide-in:90px]">
          <div data-quote>
            <blockquote>
              <p className="font-display text-[clamp(24px,3.7vw,58px)] font-semibold leading-[1.1] tracking-[-0.035em]">
                {t.headline}
              </p>
              <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-muted md:mt-6 md:text-[16px]">{t.body}</p>
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 md:mt-8">
              <span
                aria-hidden
                className="grid size-12 place-items-center rounded-full bg-white font-display text-[15px] font-semibold text-ink ring-1 ring-line"
              >
                {initials(t.name)}
              </span>
              <div>
                <p className="text-[16px] font-medium">{t.name}</p>
                <p className="mt-0.5 text-[13px] text-muted">{words.patient}</p>
                {words.translated && <p className="mt-0.5 text-[12px] text-muted">{words.translated}</p>}
              </div>
            </figcaption>
          </div>
          <div className="mt-5 flex items-center gap-3 md:hidden">
            <NavArrow dir="left" active={false} aria-label={words.previous} onClick={() => go(-1)} />
            <NavArrow dir="right" active aria-label={words.next} onClick={() => go(1)} />
            <p className="ml-2 text-[13px] tabular-nums text-muted">
              {index + 1} / {testimonials.length}
            </p>
          </div>
        </figure>
      </div>
    </section>
  );
}

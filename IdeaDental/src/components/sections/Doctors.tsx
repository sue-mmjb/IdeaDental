"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import type { doctors as englishDoctors } from "@/lib/content";
import { toggleHeight } from "@/lib/motion";
import { Eyebrow, Heading } from "../ui";
import { Chevron } from "../icons";
import { useStrings } from "../LangProvider";

type Doctor = (typeof englishDoctors)[number];

function Doctor({ d, n }: { d: Doctor; n: number }) {
  const t = useStrings().doctors;
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [lead, ...more] = d.bio;

  // Same expand/collapse choreography as the FAQ (house tokens).
  const toggle = () => {
    const next = !open;
    const panel = root.current?.querySelector<HTMLElement>("[data-bio-panel]");
    if (!panel) return;
    toggleHeight(panel, next);
    setOpen(next);
  };

  return (
    <article ref={root} data-tile style={{ "--side": n ? 1 : -1 } as CSSProperties}>
      <div data-zoom-card className="relative aspect-[3/4] overflow-hidden rounded-card bg-surface md:aspect-[6/7]">
        <Image
          data-zoom-img
          src={d.photo}
          alt={t.portrait(d.name)}
          fill
          // The portraits are landscape and cropped to these tall cards, so they are drawn about twice as wide.
          sizes="(min-width: 1024px) 55vw, (min-width: 768px) 90vw, 100vw"
          className="object-cover object-top [--near:1.1] [--slip:4%]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-night/90 via-night/25 via-35% to-transparent to-60%" />
        <div className="absolute inset-x-0 bottom-0 p-3 text-white md:p-6">
          <h3 className="font-display text-[clamp(17px,2vw,30px)] font-semibold tracking-[-0.03em]">{d.name}</h3>
          <p className="mt-0.5 text-[12px] text-white/85 md:mt-1 md:text-[14px]">{d.credentials}</p>
        </div>
      </div>

      <p className="mt-5 hidden max-w-[60ch] text-[15px] leading-relaxed text-muted sm:block">{lead}</p>
      <div
        id={`bio-${d.key}`}
        data-bio-panel
        className="overflow-hidden"
        style={{ height: 0 }}
        aria-hidden={!open}
      >
        <div className="space-y-4 pt-4" style={{ visibility: "hidden" }}>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-muted sm:hidden">{lead}</p>
          {more.map((p) => (
            <p key={p.slice(0, 24)} className="max-w-[60ch] text-[15px] leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`bio-${d.key}`}
        onClick={toggle}
        className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full text-[14px] font-medium text-primary-hover transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:mt-3 md:text-[15px]"
      >
        {open ? t.less : t.more}
        <span data-bio-icon className={`inline-block transition-transform duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}>
          <Chevron dir="down" className="size-4" />
        </span>
      </button>
    </article>
  );
}

/**
 * The heading beside the portraits from laptop up, above them on smaller screens. The doctors and the
 * line under the heading come from the page, in its language.
 */
export default function Doctors({ doctors, intro }: { doctors: Doctor[]; intro: string }) {
  const t = useStrings().doctors;
  return (
    <section id="doctors" className="bg-paper py-10 md:py-20">
      <div className="container-x lg:grid lg:grid-cols-[1fr_2.1fr] lg:gap-10">
        <div className="lg:pt-8">
          <Eyebrow data-reveal>{t.eyebrow}</Eyebrow>
          <Heading data-reveal className="mt-3 text-[clamp(28px,3.9vw,60px)] md:mt-5 lg:text-balance lg:text-[clamp(32px,3.2vw,52px)]">
            {t.heading[0]}
            <br className="hidden md:block lg:hidden" /> {t.heading[1]}
          </Heading>
          <p data-reveal className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-muted md:mt-5 md:text-[15px]">
            {intro}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:mt-12 md:gap-6 lg:mt-0">
          {doctors.map((d, n) => (
            <Doctor key={d.key} d={d} n={n} />
          ))}
        </div>
      </div>
    </section>
  );
}

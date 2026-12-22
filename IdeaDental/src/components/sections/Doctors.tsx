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
    <article ref={root} data-tile style={{ "--n": n, "--side": n ? 1 : -1 } as CSSProperties}>
      <div data-zoom-card className="@container relative aspect-[3/4] overflow-hidden rounded-card bg-surface md:aspect-[1400/900]">
        {/* Three planes that zoom as one: the portrait, the name, and the doctor cut out of the same
            portrait on top, so the lettering passes behind them. From md only: on phones the face
            fills the tile and would hide the lettering, so phones get the plain portrait. */}
        <div data-zoom-img className="absolute inset-0 will-change-transform [--near:1.18] [--slip:7%]">
          <Image
            src={d.photo}
            alt={t.portrait(d.name)}
            fill
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover object-top"
          />
          <div
            data-name-behind
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 top-[31%] hidden h-[1em] select-none font-display text-[15.5cqw] font-semibold leading-none tracking-[-0.04em] md:block ${
              d.behind.tone === "ink" ? "text-night/35" : "text-white/85"
            }`}
          >
            <span className="absolute top-0 whitespace-nowrap" style={{ right: `${100 - d.behind.split[0]}%` }}>
              {d.behind.words[0]}
            </span>
            <span className="absolute top-0 whitespace-nowrap" style={{ left: `${d.behind.split[1]}%` }}>
              {d.behind.words[1]}
            </span>
          </div>
          <Image
            src={d.behind.cutout}
            alt=""
            fill
            sizes="(min-width: 768px) 45vw, 1px"
            className="hidden object-cover object-top md:block"
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3 text-white md:p-7">
          <h3 className="font-display text-[clamp(17px,2.6vw,40px)] font-semibold tracking-[-0.03em]">{d.name}</h3>
          <p className="mt-0.5 text-[12px] text-white/85 md:mt-1 md:text-[14px]">{d.credentials}</p>
        </div>
      </div>

      <p className="mt-6 hidden max-w-[60ch] text-[15px] leading-relaxed text-muted sm:block">{lead}</p>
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
        className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full text-[14px] font-medium text-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:mt-3 md:text-[15px]"
      >
        {open ? t.less : t.more}
        <span data-bio-icon className={`inline-block transition-transform duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}>
          <Chevron dir="down" className="size-4" />
        </span>
      </button>
    </article>
  );
}

/** The doctors and the line under the heading come from the page, in its language. */
export default function Doctors({ doctors, intro }: { doctors: Doctor[]; intro: string }) {
  const t = useStrings().doctors;
  return (
    <section id="doctors" className="bg-surface py-10 md:py-20">
      <div className="container-x">
        <div>
          <Eyebrow data-reveal>{t.eyebrow}</Eyebrow>
          <Heading data-reveal className="mt-3 text-[clamp(28px,3.9vw,60px)] md:mt-5">
            {t.heading[0]}
            <br className="hidden md:block" /> {t.heading[1]}
          </Heading>
          <p data-reveal className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-muted md:mt-5 md:text-[15px]">
            {intro}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:mt-12 md:gap-8">
          {doctors.map((d, n) => (
            <Doctor key={d.key} d={d} n={n} />
          ))}
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Eyebrow } from "../ui";
import s from "./about.module.css";

/**
 * About: the statement and a short paragraph over one still photo of the treatment area.
 *
 * The photo is background only. From tablet up it sits on the right and fades out towards the
 * text; on a phone it sits under the text and fades out upwards (about.module.css).
 * The treatment area is used because no other part of the site shows it.
 */
export default function About({ lang }: { lang: Lang }) {
  const { about } = site(lang);
  return (
    <section id="about" className="relative isolate overflow-clip bg-paper pb-[68vw] pt-14 md:flex md:min-h-[clamp(440px,40vw,600px)] md:items-center md:py-20">
      <div aria-hidden data-still className={s.backdrop}>
        <div className={s.photo}>
          <Image src="/images/treatment-area.jpg" alt="" fill sizes="(min-width: 1640px) 1080px, (min-width: 768px) 66vw, 100vw" className="object-cover object-[50%_60%] opacity-80" />
        </div>
      </div>
      <div className="container-x">
        <div className="md:max-w-[46%] lg:max-w-[44%]">
          <Eyebrow data-reveal>{about.eyebrow}</Eyebrow>
          {/*
            House text reveal: a muted base layer with an identical ink layer stacked on top,
            uncovered by one clip line on scroll. Without motion the ink layer shows in full.
          */}
          <h2 data-reveal className="relative mt-4 max-w-[11ch] font-display text-[clamp(36px,4.3vw,66px)] font-semibold leading-[1.06] tracking-[-0.035em]">
            <span className="text-muted">{about.intro}</span>
            <span data-reveal-overlay aria-hidden className="absolute inset-0 text-ink">
              {about.intro}
            </span>
          </h2>
          <p data-reveal className="mt-6 max-w-[50ch] text-[16px] leading-[1.7] text-ink/75 md:text-[17px]">
            {about.philosophy}
          </p>
        </div>
      </div>
    </section>
  );
}

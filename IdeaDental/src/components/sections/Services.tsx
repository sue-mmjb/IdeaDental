import Image from "next/image";
import Link from "next/link";
import type { ServiceCategory } from "@/lib/content";
import { localize, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { ArrowPill, Heading } from "../ui";
import { ArrowUpRight } from "../icons";
import FrostGlow from "../FrostGlow";

/**
 * Service cards, after Astra's proposal of 2026-12-23. Phones: four rows, picture on the left and the
 * full description beside it. From md: two rows of a wide card and a narrow one. The wide cards are
 * photos with the copy over a navy gradient; the narrow ones (`light`) hold an artwork on pale blue
 * with the copy below it, so the eye goes to the two photos.
 *
 * SET_GRADE and SET_SCRIM make the photos read as one set. Display only: the files are untouched, and
 * the grade is kept light so teeth keep their real shade.
 */
const SET_GRADE = "saturate-[0.78] contrast-[1.05]";
// The navy holds to the copy at the foot of the card and is gone by two thirds up, clear of the teeth.
const SET_SCRIM = "bg-linear-to-t from-night/95 via-night/55 via-30% to-transparent to-68%";

function ServiceCard({ s, light, lang, className = "" }: { s: ServiceCategory; light?: boolean; lang: Lang; className?: string }) {
  return (
    <Link
      href={localize(s.cta.href, lang)}
      aria-label={`${s.label}: ${s.cta.label.toLowerCase()}`}
      data-tile
      data-zoom-card
      className={`group relative flex overflow-hidden rounded-card bg-white text-ink ring-1 ring-inset ring-line md:flex-col ${
        light ? "md:bg-linear-to-b md:from-[#eef7fc] md:to-[#d3e8f3] md:ring-brand/20" : "md:justify-end md:bg-night md:text-white md:ring-0"
      } ${className}`}
    >
      <div
        className={`relative w-[31%] shrink-0 overflow-hidden ${
          light ? "bg-linear-to-b from-[#e6f3fa] to-[#cfe6f2] md:min-h-0 md:w-full md:shrink md:flex-1 md:bg-none" : "bg-night md:absolute md:inset-0 md:w-auto"
        }`}
      >
        <Image
          data-zoom-img
          src={s.image}
          alt={s.alt}
          fill
          // A photo is cropped to fill its frame, so it is drawn wider than the frame itself.
          sizes={light ? "(min-width: 768px) 34vw, 45vw" : "(min-width: 768px) 62vw, 75vw"}
          className={
            s.cutout
              ? "object-contain p-2.5 [--near:1] [--slip:-5%] md:p-6 md:pb-0"
              : // The artwork stands on white; multiplied, the white takes the card's own pale blue.
                `object-cover ${light ? "mix-blend-multiply md:[mask-image:linear-gradient(to_bottom,#000_72%,transparent)]" : SET_GRADE}`
          }
        />
      </div>
      {!light && <div className={`absolute inset-0 hidden md:block ${SET_SCRIM}`} />}
      <div className={`relative flex min-w-0 flex-1 items-center gap-4 px-3.5 py-3 md:flex-none md:items-end md:justify-between ${light ? "md:p-6 md:pt-3" : "md:p-7"}`}>
        <div className="max-w-[46ch]">
          <h3
            className={`font-display text-[17px] font-semibold tracking-[-0.02em] md:tracking-[-0.03em] ${
              light ? "md:text-[clamp(22px,1.9vw,30px)]" : "md:text-[clamp(26px,2.7vw,42px)]"
            }`}
          >
            {s.label}
          </h3>
          <p className={`mt-0.5 text-[13px] leading-[1.4] text-muted md:mt-2 md:text-[14px] md:leading-relaxed ${light ? "md:text-ink/75" : "md:text-white/80"}`}>
            {s.description}
          </p>
          <p className={`mt-1 text-[13px] font-medium text-primary md:mt-4 md:text-[14px] ${light ? "md:text-primary-hover" : "md:text-white"}`}>
            {s.cta.label} <span aria-hidden>→</span>
          </p>
        </div>
        <span
          // On a tablet the narrow card has no room for it beside the text.
          className={`hidden size-11 shrink-0 place-items-center rounded-full border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white ${
            light ? "border-primary/35 text-ink lg:grid" : "border-white/50 md:grid"
          }`}
        >
          <ArrowUpRight className="size-5" />
        </span>
      </div>
    </Link>
  );
}

export default function Services({ lang }: { lang: Lang }) {
  const { about, services, t } = site(lang);
  const [restorative, braces, cosmetic, faq] = services;
  return (
    <section id="services" className="relative isolate bg-surface py-10 md:py-20">
      <FrostGlow variant="services" />
      <div className="container-x">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
          <div>
            <Heading data-reveal className="text-[clamp(28px,3.9vw,60px)]">
              {t.services.heading[0]}
              <br className="hidden md:block" /> {t.services.heading[1]}
            </Heading>
            <p data-reveal className="mt-3 max-w-[52ch] text-[14px] leading-relaxed text-muted md:mt-5 md:text-[15px]">
              {about.underOneRoof}
            </p>
          </div>
          <div data-reveal className="hidden shrink-0 whitespace-nowrap md:mb-2 md:block">
            <ArrowPill solid href="#contact" data-appointment>
              {t.header.request}
            </ArrowPill>
          </div>
        </div>

        {/* Phones: one under the other. From tablet up: two rows of a wide card and a narrow one, 65% to 35%. */}
        <div className="mt-6 grid gap-2.5 md:mt-12 md:gap-5">
          <div className="grid gap-2.5 md:h-[clamp(340px,30vw,460px)] md:grid-cols-[1.5fr_1fr] md:gap-5 lg:grid-cols-[1.866fr_1fr]">
            {/* Dr. Vu, 2026-11-05: highlight braces, so they take the wide tile. */}
            <ServiceCard s={braces} lang={lang} className="[--side:-1]" />
            <ServiceCard s={restorative} light lang={lang} className="[--side:1]" />
          </div>
          <div className="grid gap-2.5 md:h-[clamp(340px,30vw,460px)] md:grid-cols-[1.5fr_1fr] md:gap-5 lg:grid-cols-[1.866fr_1fr]">
            <ServiceCard s={cosmetic} lang={lang} className="[--side:-1]" />
            <ServiceCard s={faq} light lang={lang} className="[--side:1]" />
          </div>
        </div>
      </div>
    </section>
  );
}

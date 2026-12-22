import Image from "next/image";
import Link from "next/link";
import type { ServiceCategory } from "@/lib/content";
import { localize, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { ArrowPill, Heading } from "../ui";
import { ArrowUpRight } from "../icons";
import FrostGlow from "../FrostGlow";

/**
 * Service cards. Four tiles: on phones a two-by-two grid of equal tiles, from md two rows with
 * the wide tile on the left. The copy sits over a dark gradient at the foot of each tile.
 *
 * The photos come from different places (a clinical close-up, a 3D render, a patient photo), so
 * every photo tile gets the same treatment to read as one set: SET_GRADE pulls their colour
 * towards each other, and SET_SCRIM is the hero's navy instead of plain black. Display only:
 * the files are untouched, and the grade is kept light so teeth keep their real shade.
 */
const SET_GRADE = "saturate-[0.78] contrast-[1.05]";
// The navy holds to the copy at the foot of the tile. On phones the copy fills over half of a small
// tile, so it runs the full height; from md it is gone by two thirds up, clear of the teeth.
const SET_SCRIM =
  "bg-linear-to-t from-night/95 via-night/60 via-50% to-night/5 md:via-night/55 md:via-30% md:to-transparent md:to-68%";

/** The question card: on phones a night tile like the others, from md ink on paper with the artwork above the text. */
function QuestionCard({ s, className = "" }: { s: ServiceCategory; className?: string }) {
  return (
    <Link
      href={s.cta.href}
      aria-label={`${s.label}: ${s.cta.label.toLowerCase()}`}
      data-tile
      data-zoom-card
      className={`group relative block aspect-[4/5] overflow-hidden rounded-card bg-linear-to-b from-brand/55 via-primary/70 via-45% to-night text-white md:flex md:aspect-auto md:flex-col md:bg-white md:bg-none md:text-ink md:ring-1 md:ring-line ${className}`}
    >
      <div className="absolute left-1/2 top-[3%] w-[54%] -translate-x-1/2 drop-shadow-[0_18px_24px_rgba(0,30,45,0.35)] md:static md:flex md:min-h-0 md:w-full md:flex-1 md:translate-x-0 md:items-center md:justify-center md:px-7 md:pt-7 md:drop-shadow-none">
        <Image
          data-zoom-img
          src={s.image}
          alt={s.alt}
          width={468}
          height={476}
          sizes="(min-width: 768px) 20vw, 40vw"
          className="h-auto w-full object-contain [--near:1] [--slip:-14%] md:h-full md:max-h-[220px] md:w-auto"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-3 md:static md:p-7 md:pt-4">
        <div className="max-w-[40ch]">
          <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] md:text-[clamp(22px,1.9vw,30px)] md:tracking-[-0.03em]">
            {s.label}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/80 md:mt-2 md:line-clamp-none md:text-[14px] md:leading-relaxed md:text-muted">
            {s.description}
          </p>
          <p className="mt-2 text-[12px] font-medium text-white md:mt-6 md:pr-14 md:text-[14px] md:text-accent">
            {s.cta.label} <span aria-hidden>→</span>
          </p>
        </div>
      </div>
      <span className="absolute bottom-7 right-7 hidden size-11 shrink-0 place-items-center rounded-full border border-ink/25 text-ink transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white md:grid">
        <ArrowUpRight className="size-5" />
      </span>
    </Link>
  );
}

function ServiceCard({ s, large, lang, className = "" }: { s: ServiceCategory; large?: boolean; lang: Lang; className?: string }) {
  if (s.cutout) return <QuestionCard s={s} className={className} />;
  return (
    <Link
      href={localize(s.cta.href, lang)}
      aria-label={`${s.label}: ${s.cta.label.toLowerCase()}`}
      data-tile
      data-zoom-card
      className={`group relative block aspect-[4/5] overflow-hidden rounded-card bg-night text-white md:aspect-auto ${className}`}
    >
      <Image
        data-zoom-img
        src={s.image}
        alt={s.alt}
        fill
        // The photo is cropped to fill the card, so it is drawn wider than the card itself: on a
        // phone a landscape photo in these tall cards is close to the full screen width.
        sizes={large ? "(min-width: 768px) 62vw, 100vw" : "(min-width: 768px) 55vw, 100vw"}
        className={`object-cover ${SET_GRADE}`}
      />
      <div className={`absolute inset-0 ${SET_SCRIM}`} />
      <div className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-inset ring-white/15" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-3 md:p-7">
        <div className="max-w-[46ch]">
          <h3
            className={`font-display text-[17px] font-semibold tracking-[-0.02em] md:tracking-[-0.03em] ${
              large ? "md:text-[clamp(26px,2.7vw,42px)]" : "md:text-[clamp(22px,1.9vw,30px)]"
            }`}
          >
            {s.label}
          </h3>
          <p className={`mt-1 line-clamp-2 text-[12px] leading-snug text-white/80 md:mt-2 md:text-[14px] md:leading-relaxed ${large ? "md:line-clamp-3" : "md:line-clamp-2"}`}>
            {s.description}
          </p>
          <p className="mt-2 text-[12px] font-medium text-white md:mt-4 md:text-[14px]">
            {s.cta.label} <span aria-hidden>→</span>
          </p>
        </div>
        <span className="hidden size-11 shrink-0 place-items-center rounded-full border border-white/50 transition-colors group-hover:border-primary group-hover:bg-primary md:grid">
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

        {/* Phones: two by two. From tablet up: two rows of a wide card and a narrow one, 65% to 35%. */}
        <div className="mt-6 grid gap-3 md:mt-12 md:gap-5">
          <div className="grid grid-cols-2 gap-3 md:h-[clamp(340px,30vw,460px)] md:grid-cols-[1.866fr_1fr] md:gap-5">
            {/* Dr. Vu, 2026-11-05: highlight braces, so they take the wide tile. */}
            <ServiceCard s={braces} large lang={lang} className="[--side:-1]" />
            <ServiceCard s={restorative} lang={lang} className="[--side:1]" />
          </div>
          <div className="grid grid-cols-2 gap-3 md:h-[clamp(340px,30vw,460px)] md:grid-cols-[1.866fr_1fr] md:gap-5">
            <ServiceCard s={cosmetic} large lang={lang} className="[--side:-1]" />
            <ServiceCard s={faq} lang={lang} className="[--side:1]" />
          </div>
        </div>
      </div>
    </section>
  );
}

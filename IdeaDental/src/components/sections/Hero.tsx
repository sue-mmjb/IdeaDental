import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { business, hero, heroSlides, reviewSummary } from "@/lib/content";
import { PrimaryButton } from "../ui";
import { Phone } from "../icons";
import Header from "./Header";
import HeroSlideControls from "./HeroSlideControls";
import s from "./hero.module.css";

/*
 * Three photos behind one fixed headline, all built the same way. Each is a slide;
 * HeroSlideControls decides which one shows, and hero.module.css holds the fades and movement.
 *
 * From laptop up every slide is the layered build Tim asked for: the background, tinted navy, then
 * the "Idea Dental" lettering, then the subject in front of it at full strength. The layers are
 * made by scripts/hero-layers.py (the patient) and scripts/hero-layers-more.py (the room and the
 * smile). On smaller screens the subject fills the frame, so one flat photo is enough and the
 * layers are never downloaded.
 *
 * The lettering is live text, not part of any photo, so it is always spelled and drawn the same.
 */
const HERO_ALT = "Smiling patient during a dental checkup at Idea Dental";
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
// A photo covering a tall phone screen is drawn far wider than the screen itself.
const SIZES = "(min-width: 1024px) 104vw, 150vw";

const at = (phone: string, desktop: string) => ({ "--at-phone": phone, "--at": desktop }) as CSSProperties;
const lag = (px: number) => ({ "--lag": `${px}px` }) as CSSProperties;

function Lettering() {
  return (
    <div
      aria-hidden
      className="container-x absolute inset-x-0 top-[14%] select-none whitespace-nowrap bg-linear-to-b from-white/60 via-white/30 to-white/0 bg-clip-text font-display text-[17vw] font-semibold leading-[0.9] tracking-[-0.05em] text-transparent max-lg:top-[17%] max-lg:text-right md:text-[14.5vw] lg:from-white/95 lg:via-white/70 lg:to-white/25 2xl:text-[232px]"
    >
      Idea Dental
    </div>
  );
}

type LayerProps = {
  src: string;
  /** The flat photo for phones and tablets, on the back layer only. */
  phoneSrc?: string;
  /** The part of it a narrow phone shows: sharper and lighter. */
  narrowSrc?: string;
  size: readonly [number, number];
  position: CSSProperties;
  motion: string;
  lagPx: number;
  alt?: string;
  /** The first slide loads at once; the others wait for HeroSlideControls. */
  first?: boolean;
};

/** One plane of a slide. The planes of a slide share one box, size and crop, so they register exactly. */
function Layer({ src, phoneSrc, narrowSrc, size: [width, height], position, motion, lagPx, alt = "", first }: LayerProps) {
  const shared = { width, height, sizes: SIZES, alt };
  const desktop = getImageProps({ src, ...shared }).props;
  const phone = phoneSrc ? getImageProps({ src: phoneSrc, ...shared }).props : undefined;
  const narrow = narrowSrc ? getImageProps({ src: narrowSrc, width: 1200, height: 1497, sizes: "100vw", alt }).props : undefined;
  return (
    <div className={`${s.plane} pointer-events-none`}>
      <div className={`${s.drift} ${s.lag}`} style={lag(lagPx)}>
        <div className={`${s.drift} ${motion}`}>
          <picture>
            <source media="(min-width: 1024px)" srcSet={desktop.srcSet ?? desktop.src} sizes={SIZES} />
            {narrow && <source media="(max-width: 479px)" srcSet={narrow.srcSet} sizes="100vw" />}
            <img
              loading={first ? "eager" : "lazy"}
              src={phone?.src ?? NOTHING}
              srcSet={phone?.srcSet}
              sizes={phone ? SIZES : undefined}
              alt={alt}
              fetchPriority={first ? "high" : "low"}
              decoding="async"
              className={`${s.photo} ${phone ? "" : "max-lg:hidden"}`}
              style={position}
            />
          </picture>
        </div>
      </div>
    </div>
  );
}

const MOTION = {
  depth: { back: s.depthBack, front: s.depth },
  pan: { back: s.panBack, front: s.pan },
};

/** Slides 2 and 3, in slide 1's format. */
function LayeredSlide({ index, slide }: { index: number; slide: (typeof heroSlides.more)[number] }) {
  const shared = { size: slide.size, position: at(slide.atPhone, slide.at) };
  const motion = MOTION[slide.motion];
  return (
    <div data-hero-slide={index} data-state="idle" data-ready="false" aria-hidden className={`${s.slide} pointer-events-none`}>
      <Layer src={slide.back} phoneSrc={slide.src} motion={motion.back} lagPx={28} {...shared} />
      <div className={`absolute inset-0 ${slide.tint}`} />
      <Lettering />
      <Layer src={slide.front} motion={motion.front} lagPx={18} {...shared} />
      {/* These photos are bright at the top, where the menu is. */}
      <div className="absolute inset-x-0 top-0 hidden h-[24%] bg-linear-to-b from-night/70 via-night/40 via-50% to-transparent lg:block" />
    </div>
  );
}

const PATIENT = { size: [2400, 1497], position: at("55% 50%", "70% 62%"), motion: s.zoom, first: true } as const;

export default function Hero() {
  return (
    <section
      id="top"
      data-hero
      className="relative isolate h-[min(100svh,800px)] min-h-[600px] touch-pan-y touch-pinch-zoom overflow-clip bg-night text-white lg:h-[min(100svh,clamp(620px,54vw,920px))]"
    >
      <div className={s.stage}>
        <div data-hero-slide={0} data-state="active" data-ready="true" className={s.slide}>
          <Layer src="/images/hero/plate.webp" phoneSrc="/images/hero.jpg" narrowSrc="/images/hero/patient-phone.jpg" lagPx={28} alt={HERO_ALT} {...PATIENT} />
          {/* The room sits back: tinted on its own, under the lettering, so the lettering reads
              bright against it and the patient and hands stand out in front. */}
          <div className="absolute inset-0 hidden bg-night/45 lg:block" />
          <Lettering />
          <Layer src="/images/hero/patient.webp" lagPx={22} {...PATIENT} />
          <Layer src="/images/hero/hands.webp" lagPx={16} {...PATIENT} />
        </div>

        {heroSlides.more.map((slide, i) => (
          <LayeredSlide key={slide.src} index={i + 1} slide={slide} />
        ))}
      </div>

      {/* Scrims: the navy gathers in the headline's corner and thins out over the photo, so the
          text stays readable while faces keep their own colour. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night from-30% via-night/45 via-58% to-night/10 lg:bg-linear-to-tr lg:from-night/90 lg:from-5% lg:via-night/58 lg:via-42% lg:to-transparent lg:to-78%" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/60 via-transparent via-35% to-transparent lg:via-40% lg:to-night/60" />

      <Header />

      <div className={`container-x absolute inset-x-0 bottom-0 pb-8 md:pb-12 2xl:pb-24 ${s.settle}`}>
        <div className="flex flex-col gap-5 md:gap-7">
          <div>
            <h1 className="font-display text-[clamp(38px,5.4vw,88px)] font-semibold leading-[1.04] tracking-[-0.04em] [text-shadow:0_2px_28px_rgb(0_40_58/0.45)]">
              {hero.headline.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-white/85 md:mt-5">{hero.body}</p>
            {/* On a narrow phone the photo controls drop onto a line of their own under the rating. */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
              <p className="flex items-center gap-2 whitespace-nowrap py-2 text-[14px] text-white/85">
                <span aria-hidden className="tracking-[0.1em] text-accent">★★★★★</span>
                <span>
                  <strong className="font-semibold text-white">{reviewSummary.rating}</strong> · {reviewSummary.count}
                </span>
              </p>
              <HeroSlideControls labels={[heroSlides.first, ...heroSlides.more.map((m) => m.label)]} />
            </div>
          </div>

          {/* Floating pill — StayGo's search bar, reworked as the appointment entry point.
              It never shrinks below its contents (that pushed the button out past the pill's edge):
              full width on phones, hugging its contents under the headline from lg. Beside the
              headline there is never room for both without the headline wrapping. */}
          <div className="flex w-full items-center gap-2 rounded-full border border-white/30 bg-white/10 p-1 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md lg:w-auto lg:self-start">
            <a
              href={business.phoneHref}
              data-appointment="desktop"
              aria-label={`Call or text ${business.phone}`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[15px] text-white/90 max-[359px]:px-2.5 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <Phone className="size-4 shrink-0" />
              <span className="hidden sm:inline">Call or text {business.phone}</span>
              <span className="sm:hidden">Call</span>
            </a>
            <PrimaryButton href="#contact" data-appointment className="flex-1 whitespace-nowrap px-6 py-2.5 max-[359px]:px-3 max-[359px]:text-[14px] lg:flex-none">
              Request an Appointment
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

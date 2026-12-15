import Image, { getImageProps } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { business, hero, heroSlides, reviewSummary } from "@/lib/content";
import { PrimaryButton } from "../ui";
import { Phone } from "../icons";
import Header from "./Header";
import HeroSlideControls from "./HeroSlideControls";
import s from "./hero.module.css";

/*
 * Three photos behind one fixed headline. Each is a slide; HeroSlideControls decides which one
 * shows, and hero.module.css holds the fades and the slow movement.
 *
 * Slide 1 is the smiling patient. From laptop up it is the layered version Tim asked for
 * (scripts/hero-layers.py): the room, then the "Idea Dental" lettering, then the patient and the
 * dentist's hands in front of it. On smaller screens his face fills the frame, so one flat photo
 * is enough and the three layers are never downloaded.
 *
 * The same lettering stands in slides 2 and 3. It is live text, not part of any photo, so it is
 * always spelled and drawn the same way.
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

/** One plane of slide 1. Every plane shares one box and crop, so they register exactly. */
function Layer({ src, phoneSrc, narrowSrc, lagPx, alt = "" }: { src: string; phoneSrc?: string; narrowSrc?: string; lagPx: number; alt?: string }) {
  const size = { width: 2400, height: 1497, sizes: SIZES, alt };
  const desktop = getImageProps({ src, ...size }).props;
  const phone = phoneSrc ? getImageProps({ src: phoneSrc, ...size }).props : undefined;
  // A phone shows under half the width of the photo, so it gets just that part: sharper and lighter.
  const narrow = narrowSrc ? getImageProps({ src: narrowSrc, width: 1200, height: 1497, sizes: "100vw", alt }).props : undefined;
  return (
    <div className={`${s.plane} pointer-events-none`}>
      <div className={`${s.drift} ${s.lag}`} style={lag(lagPx)}>
        <div className={`${s.drift} ${s.zoom}`}>
          <picture>
            <source media="(min-width: 1024px)" srcSet={desktop.srcSet ?? desktop.src} sizes={SIZES} />
            {narrow && <source media="(max-width: 479px)" srcSet={narrow.srcSet} sizes="100vw" />}
            <img
              src={phone?.src ?? NOTHING}
              srcSet={phone?.srcSet}
              sizes={phone ? SIZES : undefined}
              alt={alt}
              fetchPriority="high"
              decoding="async"
              className={`${s.photo} ${phone ? "" : "max-lg:hidden"}`}
              style={at("55% 50%", "70% 62%")}
            />
          </picture>
        </div>
      </div>
    </div>
  );
}

/** Slides 2 and 3: one photo, its own light tint, and the lettering. */
function PhotoSlide({ index, slide, children }: { index: number; slide: (typeof heroSlides.more)[number]; children: ReactNode }) {
  return (
    <div data-hero-slide={index} data-state="idle" data-ready="false" aria-hidden className={`${s.slide} pointer-events-none`}>
      <div className={s.plane}>
        <div className={`${s.drift} ${s.lag}`}>
          <div className={`${s.drift} ${slide.motion === "pan" ? s.pan : s.depth}`}>
            <Image src={slide.src} alt="" fill sizes={SIZES} fetchPriority="low" className={s.photo} style={at(slide.atPhone, slide.at)} />
          </div>
        </div>
      </div>
      <div className={`absolute inset-0 ${slide.tint}`} />
      {/* These photos are bright at the top, where the menu is. */}
      <div className="absolute inset-x-0 top-0 hidden h-[34%] bg-linear-to-b from-night/75 via-night/50 via-40% to-transparent lg:block" />
      {children}
    </div>
  );
}

export default function Hero() {
  const [room, smile] = heroSlides.more;
  return (
    <section
      id="top"
      data-hero
      className="relative isolate h-[min(100svh,800px)] min-h-[600px] touch-pan-y touch-pinch-zoom overflow-clip bg-night text-white lg:h-[min(100svh,clamp(620px,54vw,920px))]"
    >
      <div className={s.stage}>
        <div data-hero-slide={0} data-state="active" data-ready="true" className={s.slide}>
          <Layer src="/images/hero/plate.webp" phoneSrc="/images/hero.jpg" narrowSrc="/images/hero/patient-phone.jpg" lagPx={28} alt={HERO_ALT} />
          {/* The room sits back: tinted on its own, under the lettering, so the lettering reads
              bright against it and the patient and hands stand out in front. */}
          <div className="absolute inset-0 hidden bg-night/45 lg:block" />
          <Lettering />
          <Layer src="/images/hero/patient.webp" lagPx={22} />
          <Layer src="/images/hero/hands.webp" lagPx={16} />
        </div>

        <PhotoSlide index={1} slide={room}>
          <Lettering />
        </PhotoSlide>

        <PhotoSlide index={2} slide={smile}>
          <div className={s.plane}>
            <div className={`${s.drift} ${s.lag}`}>
              <div className={`${s.behindFace} ${s.pan}`} style={at(smile.atPhone, smile.at)}>
                <div className={`${s.drift} ${s.unpan}`}>
                  <div className={s.heroBox}>
                    <Lettering />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PhotoSlide>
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

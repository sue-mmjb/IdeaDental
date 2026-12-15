import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { business, hero, heroSlides, reviewSummary } from "@/lib/content";
import { PrimaryButton } from "../ui";
import { Phone } from "../icons";
import Header from "./Header";
import HeroSlideControls from "./HeroSlideControls";

/*
 * Layered hero (Tim: "use Nano Banana to do layering"). scripts/hero-layers.py splits the hero
 * photo into three planes: a background plate, the patient, and the dentist's hands. When all
 * three files exist the hero stacks them, with the "Idea Dental" watermark between the plate and
 * the patient so the lettering passes behind his head, and choreography.ts moves each plane a
 * little differently. Without the files the hero is the single photo, exactly as before.
 * Checked once at build time: the page is static.
 *
 * Slideshow: the hero above is photo 1. The photos in content.ts (heroSlides) are stacked over
 * it, each invisible until HeroSlideControls marks it active, when it fades in. They sit above
 * the planes and below the scrims, so the headline, text and buttons stay exactly as they are.
 */
const HERO_ALT = "Smiling patient during a dental checkup at Idea Dental";
const LAYERED = ["plate", "patient", "hands"].every((name) =>
  existsSync(path.join(process.cwd(), "public", "images", "hero", `${name}.webp`)),
);

/** One plane of the photo. Every plane uses the same oversized box and crop, so they register exactly. */
function Layer({ name, depth, z, alt = "" }: { name: string; depth: number; z: string; alt?: string }) {
  return (
    // Outer: pointer parallax (x / y). Inner: entrance and scroll drift. Kept apart so they never fight.
    <div data-hero-layer={name} data-depth={depth} className={`pointer-events-none absolute -inset-[6%] ${z}`}>
      <div data-hero-layer-inner className="relative size-full">
        <Image src={`/images/hero/${name}.webp`} alt={alt} fill preload sizes="112vw" className="object-cover object-[70%_40%]" />
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" data-hero className="relative isolate h-[100svh] min-h-[660px] overflow-hidden bg-night text-white">
      {LAYERED ? (
        <>
          <Layer name="plate" depth={8} z="-z-50" />
          {/* The room sits back: tinted on its own, under the lettering, so the lettering reads
              bright against it and the patient and hands stand out in front. */}
          <div className="absolute inset-0 -z-[45] bg-night/45" />
          <Layer name="patient" depth={20} z="-z-30" alt={HERO_ALT} />
          <Layer name="hands" depth={36} z="-z-20" />
        </>
      ) : (
        <div data-hero-bg className="absolute inset-0 -z-20">
          <Image src="/images/hero.jpg" alt={HERO_ALT} fill preload sizes="100vw" className="object-cover object-[70%_40%]" />
        </div>
      )}
      {heroSlides.more.map((slide, i) => (
        <div
          key={slide.src}
          data-hero-slide={i + 1}
          data-active="false"
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-[15] scale-105 opacity-0 transition-[opacity,scale] duration-[1400ms,9000ms] ease-[ease,linear] data-[active=true]:scale-100 data-[active=true]:opacity-100 motion-reduce:scale-100 motion-reduce:duration-300"
        >
          <Image src={slide.src} alt="" fill sizes="(max-width: 767px) 200vw, 100vw" fetchPriority="low" className={`object-cover ${slide.position}`} />
          {/* These rooms are brighter than the hero photo, so each carries its own tint. */}
          <div className="absolute inset-0 bg-night/45" />
        </div>
      ))}
      {/* Deep left/bottom scrim keeps the headline legible over a bright clinical photo. Layered, the
          room carries its own tint, so the scrim over the patient is lighter and he keeps his colour;
          from lg it runs from the headline's corner up to the right, leaving the lettering brighter. */}
      <div
        className={`absolute inset-0 -z-10 ${LAYERED ? "bg-linear-to-r from-night/85 via-night/35 to-transparent lg:bg-linear-to-tr" : "bg-linear-to-r from-night/85 via-night/45 to-night/10"}`}
      />
      <div
        className={`absolute inset-0 -z-10 bg-linear-to-b ${LAYERED ? "from-night/40 via-transparent to-night/80" : "from-night/55 via-transparent to-night/80"}`}
      />

      {/* Massive watermark — outer div scrubs with scroll, inner div handles the intro. Layered, from
          lg: it sits behind the patient (and under the scrims, so it is drawn stronger) and starts
          at the left, so the hands and his head each cut across it and letters show on both sides.
          On narrower, taller screens his face fills the frame and would hide it, so it stays in front. */}
      <div
        data-hero-watermark
        data-depth={LAYERED ? 13 : undefined}
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-[15%] select-none md:top-[13%] ${LAYERED ? "-z-10 lg:-z-40" : "-z-10"}`}
      >
        <div
          data-hero-watermark-inner
          className={`container-x flex whitespace-nowrap bg-linear-to-b bg-clip-text font-display text-[17vw] font-semibold leading-[0.9] tracking-[-0.05em] text-transparent md:text-[14.5vw] 2xl:text-[232px] ${
            LAYERED
              ? "justify-end from-white/35 via-white/15 to-white/0 lg:justify-start lg:from-white/95 lg:via-white/70 lg:to-white/25"
              : "justify-end from-white/35 via-white/15 to-white/0"
          }`}
        >
          Idea Dental
        </div>
      </div>

      <Header />

      <div className="container-x absolute inset-x-0 bottom-0 pb-10 md:pb-14">
        <div className="flex flex-col gap-8 2xl:flex-row 2xl:items-end 2xl:justify-between">
          <div>
            <h1 className="font-display text-[clamp(40px,5.4vw,88px)] font-semibold leading-[1.04] tracking-[-0.04em]">
              {hero.headline.map((line) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <span data-hero-line className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <p data-hero-line className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-white/80">
              {hero.body}
            </p>
            {/* On a narrow phone the photo controls drop onto a line of their own under the rating. */}
            <div data-hero-line className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
              <p className="flex items-center gap-2 whitespace-nowrap py-2 text-[14px] text-white/85">
                <span aria-hidden className="tracking-[0.1em] text-accent">★★★★★</span>
                <span>
                  <strong className="font-semibold text-white">{reviewSummary.rating}</strong> · {reviewSummary.count}
                </span>
              </p>
              <HeroSlideControls labels={[heroSlides.first, ...heroSlides.more.map((s) => s.label)]} />
            </div>
          </div>

          {/* Floating pill — StayGo's search bar, reworked as the appointment entry point.
              It never shrinks below its contents (that pushed the button out past the pill's edge):
              full width on phones, hugging its contents under the headline from lg, and beside the
              headline only from 2xl, where there is room for both without the headline wrapping further. */}
          <div
            data-hero-search
            className="flex w-full items-center gap-2 rounded-full border border-white/30 bg-white/10 p-1 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md lg:w-auto lg:self-start 2xl:mb-2 2xl:shrink-0 2xl:self-auto"
          >
            <a
              href={business.phoneHref}
              data-appointment="desktop"
              aria-label={`Call or text ${business.phone}`}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-4 text-[15px] text-white/90 transition-colors hover:text-white"
            >
              <Phone className="size-4 shrink-0" />
              <span className="hidden sm:inline">Call or text {business.phone}</span>
              <span className="sm:hidden">Call</span>
            </a>
            <PrimaryButton href="#contact" data-appointment className="flex-1 whitespace-nowrap px-6 py-2.5 lg:flex-none">
              Request an Appointment
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

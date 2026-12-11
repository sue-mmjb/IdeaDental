import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { business, hero, reviewSummary } from "@/lib/content";
import { PrimaryButton } from "../ui";
import { Phone } from "../icons";
import Header from "./Header";

/*
 * Layered hero (Tim: "use Nano Banana to do layering"). scripts/hero-layers.py splits the hero
 * photo into three planes: a background plate, the patient, and the dentist's hands. When all
 * three files exist the hero stacks them, with the "Idea Dental" watermark between the plate and
 * the patient so the lettering passes behind his head, and choreography.ts moves each plane a
 * little differently. Without the files the hero is the single photo, exactly as before.
 * Checked once at build time: the page is static.
 */
const HERO_ALT = "Smiling patient during a dental checkup at Idea Dental";
const LAYERED = ["plate", "patient", "hands"].every((name) =>
  existsSync(path.join(process.cwd(), "public", "images", "hero", `${name}.webp`)),
);

/** One plane of the photo. Every plane uses the same oversized box and crop, so they register exactly. */
function Layer({ name, depth, z, alt = "" }: { name: string; depth: number; z: string; alt?: string }) {
  return (
    // Outer: pointer parallax (x / y). Inner: entrance and scroll drift. Kept apart so they never fight.
    <div data-hero-layer={name} data-depth={depth} className={`pointer-events-none absolute -inset-[3%] ${z}`}>
      <div data-hero-layer-inner className="relative size-full">
        <Image src={`/images/hero/${name}.webp`} alt={alt} fill preload sizes="106vw" className="object-cover object-[70%_40%]" />
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" data-hero className="relative isolate h-[100svh] min-h-[660px] overflow-hidden bg-night text-white">
      {LAYERED ? (
        <>
          <Layer name="plate" depth={6} z="-z-50" />
          <Layer name="patient" depth={14} z="-z-30" alt={HERO_ALT} />
          <Layer name="hands" depth={24} z="-z-20" />
        </>
      ) : (
        <div data-hero-bg className="absolute inset-0 -z-20">
          <Image src="/images/hero.jpg" alt={HERO_ALT} fill preload sizes="100vw" className="object-cover object-[70%_40%]" />
        </div>
      )}
      {/* Deep left/bottom scrim keeps the headline legible over a bright clinical photo. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/85 via-night/45 to-night/10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/55 via-transparent to-night/80" />

      {/* Massive watermark — outer div scrubs with scroll, inner div handles the intro. Layered, from
          lg: it sits behind the patient (and under the scrims, so it is drawn a little stronger).
          On narrower, taller screens his face fills the frame and would hide it, so it stays in front. */}
      <div
        data-hero-watermark
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-[15%] select-none md:top-[13%] ${LAYERED ? "-z-10 lg:-z-40" : "-z-10"}`}
      >
        <div
          data-hero-watermark-inner
          className={`container-x flex justify-end whitespace-nowrap bg-linear-to-b bg-clip-text font-display text-[17vw] font-semibold leading-[0.9] tracking-[-0.05em] text-transparent md:text-[14.5vw] 2xl:text-[232px] ${
            LAYERED
              ? "from-white/35 via-white/15 to-white/0 lg:from-white/70 lg:via-white/40 lg:to-white/5"
              : "from-white/35 via-white/15 to-white/0"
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
            <p data-hero-line className="mt-4 flex items-center gap-2 text-[14px] text-white/85">
              <span aria-hidden className="tracking-[0.1em] text-accent">★★★★★</span>
              <span>
                <strong className="font-semibold text-white">{reviewSummary.rating}</strong> · {reviewSummary.count}
              </span>
            </p>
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
              aria-label={`Call or text ${business.phone}`}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-4 text-[15px] text-white/90 transition-colors hover:text-white"
            >
              <Phone className="size-4 shrink-0" />
              <span className="hidden sm:inline">Call or text {business.phone}</span>
              <span className="sm:hidden">Call</span>
            </a>
            <PrimaryButton href="#contact" className="flex-1 whitespace-nowrap px-6 py-2.5 lg:flex-none">
              Request an Appointment
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

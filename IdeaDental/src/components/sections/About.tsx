import { about } from "@/lib/content";
import { Eyebrow } from "../ui";
import OfficePhotos from "./OfficePhotos";

/**
 * About: the statement and the philosophy paragraph on the left, photos of the practice on the
 * right (OfficePhotos.tsx).
 */
export default function About() {
  return (
    <section id="about" className="bg-paper py-14 md:py-20">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16 xl:gap-20">
        <div>
          <Eyebrow>{about.eyebrow}</Eyebrow>
          {/*
            House text reveal: a muted base layer with an identical ink layer stacked on top,
            uncovered by one clip line on scroll. Without motion the ink layer shows in full.
          */}
          <h2 className="relative mt-4 max-w-[11ch] font-display text-[clamp(34px,3.9vw,60px)] font-semibold leading-[1.08] tracking-[-0.035em]">
            <span className="text-soft">{about.intro}</span>
            <span data-reveal-overlay aria-hidden className="absolute inset-0 text-ink">
              {about.intro}
            </span>
          </h2>
          <p data-reveal className="mt-6 max-w-[60ch] text-[16px] leading-[1.7] text-muted md:text-[17px]">
            {about.philosophy}
          </p>
        </div>

        <OfficePhotos />
      </div>
    </section>
  );
}

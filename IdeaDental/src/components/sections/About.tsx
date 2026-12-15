import { about } from "@/lib/content";
import { Eyebrow } from "../ui";
import ClinicGallery from "./ClinicGallery";

/**
 * About: the statement and a short paragraph on the left, the photos of the practice on the
 * right. ClinicGallery.tsx lays out both columns, since its "View Our Clinic" button sits under
 * this text and opens the photos.
 */
export default function About() {
  return (
    <section id="about" className="bg-paper py-14 md:py-20">
      <ClinicGallery>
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
        <p data-reveal className="mt-6 max-w-[52ch] text-[16px] leading-[1.7] text-muted md:text-[17px]">
          {about.philosophy}
        </p>
      </ClinicGallery>
    </section>
  );
}

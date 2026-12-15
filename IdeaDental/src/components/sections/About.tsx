import Image from "next/image";
import { about, officePhotos } from "@/lib/content";
import { Eyebrow } from "../ui";

/**
 * About: the statement and the philosophy paragraph on the left, photos of the practice on the
 * right. The photos are two rows that end flush on both sides: the team at work beside the
 * consultation room, then three smaller views of the office.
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

        <div data-reveal className="grid gap-2.5 md:gap-3">
          <div className="flex gap-2.5 md:gap-3">
            {officePhotos.lead.map((photo) => (
              // Width in proportion to the photo's own shape, so both come out the same height.
              <div
                key={photo.src}
                className="relative min-w-0 overflow-hidden rounded-[14px] bg-surface md:rounded-card"
                style={{ flex: `${photo.ratio} 1 0%`, aspectRatio: photo.ratio }}
              >
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2.5 md:gap-3">
            {officePhotos.small.map((photo) => (
              <div key={photo.src} className="relative aspect-[460/365] overflow-hidden rounded-[14px] bg-surface md:rounded-card">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 19vw, 33vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

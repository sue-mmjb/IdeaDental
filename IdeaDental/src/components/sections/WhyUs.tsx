import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Heading } from "../ui";
import WhyUsCards from "./WhyUsCards";

/**
 * "Why patients choose Idea Dental": the five reasons from the content file, word for word, on the
 * brand's navy (Astra's proposal, 2026-12-23). From tablet up the heading takes the first of six
 * cells and the reasons (WhyUsCards.tsx) the other five, so no cell is left empty.
 */
export default function WhyUs({ lang }: { lang: Lang }) {
  const { whyUs } = site(lang);
  return (
    <section id="why" className="relative isolate overflow-x-clip bg-linear-to-br from-[#0b5677] via-night to-[#002c42] py-10 text-white md:py-20">
      {/* One soft curve along the foot of the section. */}
      <svg aria-hidden data-still viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-[34%] w-full md:h-[48%]">
        <path d="M0 96C330 214 960 236 1440 0V260H0Z" fill="#fff" fillOpacity="0.045" />
      </svg>
      <div className="container-x md:grid md:grid-cols-2 lg:grid-cols-3">
        <div data-reveal className="md:pr-8 md:pb-9">
          <p className="flex items-center gap-2.5 text-[12px] uppercase tracking-[0.14em] text-white/80">
            <span aria-hidden className="h-px w-6 shrink-0 bg-white/60" />
            <span>{whyUs.eyebrow}</span>
          </p>
          <Heading className="mt-3 text-balance text-[clamp(28px,3.9vw,60px)] md:mt-5 lg:text-[clamp(32px,3.2vw,52px)]">{whyUs.heading}</Heading>
        </div>
        <WhyUsCards reasons={whyUs.reasons} />
      </div>
    </section>
  );
}

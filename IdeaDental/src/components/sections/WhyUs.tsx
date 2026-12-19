import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Eyebrow, Heading } from "../ui";
import WhyUsCards from "./WhyUsCards";

/**
 * "Why patients choose Idea Dental": the five reasons from the content file, word for word, each
 * on a card (WhyUsCards.tsx).
 */
export default function WhyUs({ lang }: { lang: Lang }) {
  const { whyUs } = site(lang);
  return (
    <section id="why" className="overflow-x-clip bg-paper py-10 md:py-20">
      <div className="container-x">
        <div data-reveal>
          <Eyebrow>{whyUs.eyebrow}</Eyebrow>
          <Heading className="mt-3 text-[clamp(28px,3.9vw,60px)] md:mt-5">{whyUs.heading}</Heading>
        </div>
        <WhyUsCards reasons={whyUs.reasons} />
      </div>
    </section>
  );
}

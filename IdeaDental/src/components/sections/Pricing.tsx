import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { ArrowPill, Eyebrow, Heading } from "../ui";
import PriceEstimator from "./PriceEstimator";

/**
 * Insurance + the practice's current price list, set as a quiet editorial table. The table is
 * PriceEstimator: the same list, with a plus on each row to add treatments up into an estimate.
 * On phones the same list also opens over any page, from the bar at the foot of the screen.
 */
export default function Pricing({ lang }: { lang: Lang }) {
  const { business, insurance, pricing, pricingDisclaimer, pricingNotes, t } = site(lang);
  return (
    <section id="pricing" className="bg-paper pb-10 md:pb-20">
      <div className="container-x grid gap-6 md:grid-cols-[0.37fr_0.63fr] md:gap-8">
        <div data-reveal>
          <Eyebrow>{t.pricing.eyebrow}</Eyebrow>
          <Heading className="mt-3 text-[clamp(28px,3.9vw,60px)] md:mt-5">{t.pricing.heading}</Heading>
          <p className="mt-3 text-[16px] leading-relaxed text-muted md:mt-6 md:max-w-[40ch] md:text-[15px]">{insurance}</p>
          <dl className="mt-8 hidden gap-6 sm:grid sm:grid-cols-2 md:grid-cols-1 md:gap-5">
            {pricingNotes.map((n) => (
              <div key={n.title} className="border-t border-line pt-4">
                <dt className="font-display text-[16px] font-semibold tracking-[-0.01em]">{n.title}</dt>
                <dd className="mt-1 text-[14px] leading-relaxed text-muted">{n.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 hidden md:mt-10 md:block">
            <ArrowPill href="#contact" data-appointment>
              {t.pricing.textToBook}
            </ArrowPill>
          </div>
        </div>

        <PriceEstimator rows={pricing} smsHref={business.smsHref} />

        <p data-reveal className="text-[14px] leading-relaxed text-muted md:col-start-2 md:text-[13px]">
          {pricingDisclaimer}
        </p>
      </div>
    </section>
  );
}

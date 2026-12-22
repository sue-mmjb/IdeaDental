import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Faq from "@/components/sections/Faq";
import Footer from "@/components/sections/Footer";
import PageHeroPhoto from "@/components/PageHeroPhoto";
import { alternates, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { strings } from "@/lib/strings";

export const faqMeta = (lang: Lang): Metadata => ({ ...strings[lang].meta.faq, alternates: alternates("/faq") });

/** Every question, on its own page, so the homepage only carries the handful most people ask. */
export default function FaqPage({ lang }: { lang: Lang }) {
  const { faqs, t } = site(lang);
  return (
    <>
      <main>
        <div data-page-hero className="relative isolate overflow-hidden bg-night text-white">
          <PageHeroPhoto src="/images/gallery-waiting.jpg" position="50% 78%" />
          <Header />
          <div className="container-x pb-12 pt-10 md:pb-16 md:pt-14">
            <p className="text-[15px] text-white/70">{t.faqPage.count(faqs.length)}</p>
            <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(34px,4.6vw,68px)] font-semibold leading-[1.06] tracking-[-0.035em]">
              {t.faqPage.title}
            </h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-white/75">{t.faqPage.intro}</p>
          </div>
        </div>
        <Faq wave items={faqs} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

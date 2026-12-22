import type { Metadata } from "next";
import intro from "@/components/intro/opening.module.css";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import WhyUs from "@/components/sections/WhyUs";
import Doctors from "@/components/sections/Doctors";
import Technology from "@/components/sections/Technology";
import Pricing from "@/components/sections/Pricing";
import Testimonials from "@/components/sections/Testimonials";
import Faq from "@/components/sections/Faq";
import Footer from "@/components/sections/Footer";
import { alternates, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

/** How many questions the homepage shows; the rest live on the FAQ page. */
const HOME_FAQ_COUNT = 6;

// The title and description are the root layout's.
export const homeMeta: Metadata = { alternates: alternates("/") };

/** The homepage, in either language: app/(en)/page.tsx at "/", app/(es)/es/page.tsx at "/es". */
export default function HomePage({ lang }: { lang: Lang }) {
  const c = site(lang);
  return (
    <>
      <main>
        {/* On computers the hero stays put for a stretch of scrolling, for the scene in it (intro/Opening.tsx). */}
        <div className={intro.track}>
          <Hero lang={lang} />
        </div>
        <About lang={lang} />
        <Services lang={lang} />
        <WhyUs lang={lang} />
        <Doctors doctors={c.doctors} intro={c.intros.doctors} />
        <Technology lang={lang} />
        <Pricing lang={lang} />
        <Testimonials testimonials={c.testimonials} reviewSummary={c.reviewSummary} />
        <Faq compact items={c.faqs.slice(0, HOME_FAQ_COUNT)} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

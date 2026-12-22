import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import CasePhoto from "@/components/CasePhoto";
import CaseViewer from "@/components/CaseViewer";
import PageHeroPhoto from "@/components/PageHeroPhoto";
import FrostGlow from "@/components/FrostGlow";
import { alternates, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { strings } from "@/lib/strings";

export const beforeAfterMeta = (lang: Lang): Metadata => ({
  ...strings[lang].meta.beforeAfter,
  alternates: alternates("/before-after"),
});

/** Every case on its own page, as a grid; the homepage links here instead of carrying the row. */
export default function BeforeAfterPage({ lang }: { lang: Lang }) {
  const { intros, results, t } = site(lang);
  return (
    <>
      <main>
        <div data-page-hero className="relative isolate overflow-hidden bg-night text-white">
          <PageHeroPhoto src="/images/team-treatment.jpg" position="50% 30%" />
          <Header />
          <div className="container-x pb-12 pt-10 md:pb-16 md:pt-14">
            <p className="text-[15px] text-white/70">{t.galleryPage.count(results.length)}</p>
            <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(34px,4.6vw,68px)] font-semibold leading-[1.06] tracking-[-0.035em]">
              {t.galleryPage.title}
            </h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-white/75">{intros.results}</p>
          </div>
        </div>

        <section className="relative isolate bg-paper py-12 md:py-16">
          <FrostGlow />
          <div className="container-x grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {results.map((r, i) => (
              <figure key={r.key} data-tile="flat">
                <CasePhoto result={r} lang={lang} eager={i < 4} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw" />
                <figcaption className="mt-3 px-1">
                  <p className="font-display text-[16px] font-semibold tracking-[-0.01em]">
                    {r.treatment}
                    {r.timing && <span className="font-normal text-ink/70"> · {r.timing}</span>}
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted">{r.category}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <CaseViewer cases={results} />
      <Footer lang={lang} />
    </>
  );
}

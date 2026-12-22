import Link from "next/link";
import { localize, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import FooterMark from "./FooterMark";
import LanguageLink from "../LanguageLink";
import FrostGlow from "../FrostGlow";

/**
 * The closing of every page, in two parts, after the Diamond Smiles pattern Sue pointed to:
 *
 * 1. Contact (#contact): the approved closing line and both CTAs, then ONE key/value card with
 *    the practice details. Label left, value right, one row per fact, so it reads the same on a
 *    phone as on a desktop with nothing floating.
 * 2. Footer: brand, Visit, Explore and Services columns on the night background, a single line
 *    of small print, then the logo pressed page-wide into the background (FooterMark).
 *    The brand column carries the language button, so it is at the foot of every page too.
 *
 * The services list (every service a link: the three with a page go there, the rest to the price
 * list, where each one is a row) is in strings.ts, with the other words.
 */

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    // Phones: label above the value, full width, so nothing wraps into a stray word. From sm: label left, value right.
    <div className="grid gap-2 border-b border-line py-4 last:border-0 sm:grid-cols-[140px_1fr] sm:gap-4">
      <dt className="text-[12px] uppercase tracking-[0.12em] text-muted sm:pt-0.5">{label}</dt>
      <dd className="text-[15px] leading-relaxed text-ink sm:text-right">{children}</dd>
    </div>
  );
}

export default function Footer({ lang }: { lang: Lang }) {
  const { business, hours, nav, t: words } = site(lang);
  const t = words.footer;
  return (
    <>
      {/* Contact */}
      <section id="contact" className="relative isolate bg-surface py-14 md:py-20">
        <FrostGlow />
        <div className="container-x">
          <div className="text-center">
            <p data-reveal className="text-[13px] uppercase tracking-[0.14em] text-muted">
              {business.name} · Houston, TX
            </p>
            <h2
              data-reveal
              className="mx-auto mt-4 max-w-[18ch] font-display text-[clamp(32px,4vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em]"
            >
              {t.heading}
            </h2>
            <p data-reveal className="mx-auto mt-4 max-w-[60ch] text-[16px] leading-relaxed text-muted">
              {t.intro}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href={business.smsHref}
                data-appointment="desktop"
                data-hover-scale
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.request}
              </a>
            </div>
          </div>

          <dl className="mx-auto mt-10 max-w-[760px] rounded-card bg-white px-5 py-2 ring-1 ring-line sm:px-8 md:mt-12">
            <Row label={t.address}>
              {business.address.line1}
              <br />
              {business.address.line2}
              <span className="text-muted"> · </span>
              <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="whitespace-nowrap text-primary underline-offset-4 hover:underline">
                {t.directions}
              </a>
            </Row>
            <Row label={t.phone}>
              <a href={business.phoneHref} className="font-display text-[18px] font-semibold tracking-[-0.01em] hover:text-primary">
                {business.phone}
              </a>
            </Row>
            <Row label={t.fax}>{business.fax}</Row>
            {/* Office hours: one row per day, time and note on the right, after the schedule table Sue approved. */}
            <div className="border-b border-line py-4">
              <dt className="text-[12px] uppercase tracking-[0.12em] text-muted">{t.hours}</dt>
              <dd className="mt-2">
                <ul className="divide-y divide-line/70">
                  {hours.map((h) => (
                    <li key={h.day} className="flex items-baseline justify-between gap-3 py-1.5 text-[14px] leading-relaxed">
                      <span className="shrink-0 text-muted">{h.day}</span>
                      <span className="text-right">
                        <span className="block whitespace-nowrap font-medium tabular-nums text-ink">{h.time}</span>
                        {h.note && <span className="block text-[12px] text-muted">{h.note}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <Row label={t.languages}>{t.languagesValue(business.languages)}</Row>
            <Row label={t.dentist}>{t.dentistValue}</Row>
          </dl>
        </div>
      </section>

      {/* Footer: on phones a tight two-column grid (brand, Visit | Explore, Services, small print) that fits
          one screen; from md the four columns of the design. */}
      {/* One screen, whatever the device (Sue, 2026-12-23): the lines sit closer together on a low screen
          and further apart on a tall one (--row), and the big logo takes the height that is left. 57px is
          the menu at the top; below lg the padding at the foot clears the call / appointment bar. Only a
          screen too low for the text itself (a phone on its side) makes it longer than the screen. The
          Spanish names are longer, so on phones they are set a little smaller: one line each. */}
      <footer className="overflow-clip bg-night text-white [--row:clamp(24px,3.5svh,36px)] lg:[--row:clamp(24px,3.4svh,38px)]">
        <div className="container-x flex min-h-[calc(100svh-57px)] flex-col pb-[calc(68px+max(12px,env(safe-area-inset-bottom)))] pt-[clamp(8px,calc(6svh-30px),32px)] md:pt-[clamp(20px,4.4svh,60px)] lg:pb-[clamp(10px,2svh,24px)]">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-x-5 gap-y-[clamp(8px,calc(7svh-38px),26px)] md:grid-cols-[1.5fr_1fr_1fr_1.3fr] md:gap-10">
            <div className="col-span-2 grid grid-cols-[1fr_auto] items-center md:col-span-1 md:block">
              {/* The name set in type, not the logo image: the logo itself stays in the top menu. */}
              <Link
                href={localize("/", lang)}
                aria-label={t.home(business.name)}
                className="inline-block font-display text-[26px] font-bold leading-none tracking-[-0.03em] text-white md:text-[34px]"
              >
                {business.name}
              </Link>
              <p className="col-span-2 mt-[clamp(2px,calc(4svh-24px),12px)] text-[14px] leading-[1.35] text-white/85 md:mt-[clamp(8px,1.7svh,16px)] md:max-w-[36ch] md:text-[16px] md:leading-normal">{t.about}</p>
              <p className="col-span-2 mt-1 text-[13px] leading-[1.4] text-white/70 md:mt-2 md:text-[15px]">{t.careBy}</p>
              <LanguageLink
                icon
                className="col-start-2 row-start-1 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/30 px-4 text-[14px] font-medium text-white transition-colors hover:border-white md:mt-[clamp(8px,1.9svh,20px)] md:min-h-11"
              />
            </div>

            <div>
              <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/60 md:text-[13px]">{t.visit}</h3>
              <address className="mt-1 text-[14px] not-italic leading-[1.45] text-white/85 md:mt-2 md:text-[15px] md:leading-relaxed">
                <a
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t.map(`${business.name}, ${business.address.line1}, ${business.address.line2}`)}
                  className="transition-colors hover:text-white"
                >
                  {business.name}
                  <br />
                  {business.address.line1}
                  <br />
                  {business.address.line2}
                </a>
              </address>
            </div>

            <div>
              <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/60 md:text-[13px]">{t.explore}</h3>
              <ul className="mt-0.5 grid grid-cols-[auto_1fr] gap-x-4 text-[14px] text-white/85 max-md:[:lang(es)_&]:gap-x-2 max-md:[:lang(es)_&]:text-[clamp(12px,3.3vw,14px)] max-md:[:lang(es)_&]:tracking-[-0.01em] md:mt-1 md:grid-cols-1 md:text-[15px]">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={localize(item.href, lang)} className="inline-flex min-h-(--row) items-center leading-tight transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 md:col-span-1">
              <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/60 md:text-[13px]">{t.services}</h3>
              <ul className="mt-0.5 grid grid-cols-[auto_1fr] gap-x-5 text-[14px] text-white/85 max-md:[:lang(es)_&]:gap-x-2 max-md:[:lang(es)_&]:text-[clamp(12px,3.3vw,14px)] max-md:[:lang(es)_&]:tracking-[-0.01em] md:mt-1 md:grid-cols-1 md:text-[15px]">
                {t.serviceList.map((item) => (
                  <li key={item.label}>
                    <Link href={localize(item.href, lang)} className="inline-flex min-h-(--row) items-center leading-tight transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-[clamp(4px,calc(5svh-29px),20px)] flex items-center justify-between gap-4 border-t border-white/10 py-[clamp(5px,calc(3svh-15px),14px)] text-[clamp(11px,3.05vw,12px)] leading-[1.35] text-white/55 md:mt-[clamp(12px,3.2svh,44px)] md:py-[clamp(10px,2svh,22px)] md:text-[13px]">
            {/* Year comes from the build, so it never goes stale; Vercel rebuilds on every deploy. */}
            <p>{t.rights(new Date().getFullYear(), business.name)}</p>
            <p className="shrink-0">{t.spanish}</p>
          </div>

          <FooterMark />
        </div>
      </footer>
    </>
  );
}

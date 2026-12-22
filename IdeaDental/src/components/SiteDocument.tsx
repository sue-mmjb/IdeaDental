import type { ReactNode } from "react";
import { inter, manrope } from "@/app/fonts";
import { OPENING } from "@/components/intro/gate";
import AppointmentPanel from "@/components/sections/AppointmentPanel";
import ChatPanel from "@/components/sections/ChatPanel";
import type { Lang } from "@/lib/i18n";
import { site, type Site } from "@/lib/site";
import { LangProvider, type Shared } from "./LangProvider";
import Pop from "./Pop";
import "@/app/globals.css";

/**
 * The page around every page, in one language: <html lang>, the structured data and the parts
 * every page shares. Each language's root layout (app/(en)/layout.tsx, app/(es)/layout.tsx) is
 * just this with its language, so the two cannot differ in anything but the words.
 */

// LocalBusiness/Dentist structured data built only from verified NAP + hours.
function dentistLd({ business, pricing }: Site) {
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: business.name,
    telephone: "+1-832-664-8640",
    faxNumber: "+1-832-664-8623",
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.line1,
      addressLocality: "Houston",
      addressRegion: "TX",
      postalCode: "77076",
      addressCountry: "US",
    },
    url: "https://www.ideadentistry.com/",
    sameAs: business.social.map((s) => s.href),
    openingHoursSpecification: [
      // Regular weekly hours only — the 2nd/4th-Saturday schedule can't be expressed here.
      // (Schema.org names the days in English, whatever the page's language.)
      { dayOfWeek: ["Monday", "Thursday"], opens: "08:30", closes: "14:00" },
      { dayOfWeek: ["Tuesday", "Wednesday"], opens: "10:00", closes: "18:00" },
    ].map((h) => ({ "@type": "OpeningHoursSpecification", ...h })),
    knowsLanguage: ["en", "es"],
    priceRange: "$$",
    makesOffer: pricing.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.item },
      description: p.price,
    })),
  };
}

// FAQPage built from the same FAQ list rendered on the page, so the two never drift.
function faqLd({ faqs }: Site, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    // The English pages have always gone without; the Spanish ones say what they are.
    ...(lang === "es" && { inLanguage: "es" }),
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * Runs before anything else on the page. Sections lower down are laid out only as they near the
 * screen (globals.css), which a jump to one of them cannot wait for. So for a link to a section,
 * back and forward, and a reload or return to a page, the whole page is laid out at once instead.
 * The same in both languages: "/es#pricing" is a link to a section like "/#pricing".
 */
const JUMPS = `(function(){var d=document.documentElement,j=function(){d.dataset.jump=""};
var n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
if(location.hash||(n&&n.type!=="navigate"))j();
addEventListener("popstate",j);
addEventListener("click",function(e){var a=e.target instanceof Element&&e.target.closest("a[href*='#']");if(a&&!a.hasAttribute("data-appointment"))j()},true)})()`;

export default function SiteDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  const c = site(lang);
  // What the parts on every page need in the browser, in this language only (LangProvider).
  const shared: Shared = {
    lang,
    nav: c.nav,
    hours: c.hours,
    pricing: c.pricing,
    insurance: c.insurance,
    pricingDisclaimer: c.pricingDisclaimer,
  };
  return (
    // data-jump and data-opening may be set by JUMPS and OPENING before React takes over the page.
    // data-scroll-behavior: links within a page glide, but another page opens at its top at once.
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${manrope.variable} antialiased`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: OPENING }} />
        <script dangerouslySetInnerHTML={{ __html: JUMPS }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dentistLd(c)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(c, lang)) }} />
        <LangProvider value={shared}>
          {children}
          <ChatPanel />
          <AppointmentPanel />
          <Pop />
        </LangProvider>
      </body>
    </html>
  );
}

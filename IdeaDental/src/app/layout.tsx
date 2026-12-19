import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import AppointmentPanel from "@/components/sections/AppointmentPanel";
import { business, faqs, pricing } from "@/lib/content";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Dentist in Houston, TX | Idea Dental: Affordable, Bilingual Dental Care",
  description:
    "Idea Dental is a bilingual family dentist in Houston, TX. Metal braces, dental implants, veneers and general care. 4.9★ from 119 reviews. Payment plans for treatment spread over multiple visits. Call (832) 664-8640.",
};

// LocalBusiness/Dentist structured data built only from verified NAP + hours.
const jsonLd = {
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

/**
 * Runs before anything else on the page. Sections lower down are laid out only as they near the
 * screen (globals.css), which a jump to one of them cannot wait for. So for a link to a section,
 * back and forward, and a reload or return to a page, the whole page is laid out at once instead.
 */
const JUMPS = `(function(){var d=document.documentElement,j=function(){d.dataset.jump=""};
var n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
if(location.hash||(n&&n.type!=="navigate"))j();
addEventListener("popstate",j);
addEventListener("click",function(e){var a=e.target instanceof Element&&e.target.closest("a[href*='#']");if(a&&!a.hasAttribute("data-appointment"))j()},true)})()`;

// FAQPage built from the same FAQ list rendered on the page, so the two never drift.
const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-jump may be set by JUMPS before React takes over the page.
    <html lang="en" className={`${inter.variable} ${manrope.variable} antialiased`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: JUMPS }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        {children}
        <AppointmentPanel />
      </body>
    </html>
  );
}

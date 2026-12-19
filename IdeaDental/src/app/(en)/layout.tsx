import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteDocument from "@/components/SiteDocument";
import { metadataBase } from "@/lib/i18n";
import { strings } from "@/lib/strings";

// The English site, at the root. Its Spanish twin is app/(es): each language has its own root
// layout, so each page's <html lang> is right from the first byte.
export const metadata: Metadata = { metadataBase, ...strings.en.meta.home };

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="en">{children}</SiteDocument>;
}

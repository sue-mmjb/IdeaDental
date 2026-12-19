import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteDocument from "@/components/SiteDocument";
import { metadataBase } from "@/lib/i18n";
import { strings } from "@/lib/strings";

// The Spanish site, under /es, page for page with the English one in app/(en).
export const metadata: Metadata = { metadataBase, ...strings.es.meta.home };

export default function SpanishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="es">{children}</SiteDocument>;
}

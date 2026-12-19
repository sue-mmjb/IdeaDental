"use client";

import { createContext, use, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { PriceRow, hours as englishHours, nav as englishNav } from "@/lib/content";
import { strings } from "@/lib/strings";

/**
 * The page's language, and the little of its content that the parts on every page need in the
 * browser: the menu, the price list behind the phone bar and the hours in the appointment panel.
 *
 * Each root layout (app/(en), app/(es)) passes its own language's copy in, so a page carries only
 * its own language, never both. The words the components themselves use are in strings.ts.
 */
export type Shared = {
  lang: Lang;
  nav: typeof englishNav;
  hours: typeof englishHours;
  pricing: PriceRow[];
  insurance: string;
  pricingDisclaimer: string;
};

const LangContext = createContext<Shared | null>(null);

export function LangProvider({ value, children }: { value: Shared; children: ReactNode }) {
  return <LangContext value={value}>{children}</LangContext>;
}

export function useShared(): Shared {
  const shared = use(LangContext);
  if (!shared) throw new Error("useShared: outside a LangProvider (each root layout has one)");
  return shared;
}

/** The components' own words in the page's language. */
export const useStrings = () => strings[useShared().lang];

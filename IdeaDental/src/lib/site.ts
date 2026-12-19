import * as en from "./content";
import * as es from "./content.es";
import type { Lang } from "./i18n";
import * as enServices from "./services";
import * as esServices from "./services.es";
import { strings, type Strings } from "./strings";

/**
 * Everything a page shows, in one language: the practice's content (content.ts / content.es.ts),
 * the service pages (services.ts / services.es.ts) and the components' own words (strings.ts).
 * Components take a `lang` and read from here, so there is one component per part of the page.
 */
export type Site = typeof es & {
  servicePages: typeof enServices.servicePages;
  costLine: string;
  t: Strings;
};

const sites: Record<Lang, Site> = {
  en: { ...en, servicePages: enServices.servicePages, costLine: enServices.costLine, t: strings.en },
  es: { ...es, servicePages: esServices.servicePages, costLine: esServices.costLine, t: strings.es },
};

export const site = (lang: Lang): Site => sites[lang];

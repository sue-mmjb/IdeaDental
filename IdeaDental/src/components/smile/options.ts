/**
 * The smile preview's options, one list for the dialog and the server route.
 *
 * To switch an option off before launch, set its `enabled` to false and rebuild: it disappears
 * from the dialog and the server refuses it. `edit` is the instruction sent to the image model;
 * the option with no `edit` is the visitor's own untouched photo.
 *
 * Prototype by GPT-6.3 Astra (2026-12-16). The option list and wording have NOT been reviewed by
 * the dentist yet.
 */
export type Locale = "en" | "es";

export type SmileOption = {
  id: string;
  enabled: boolean;
  en: string;
  es: string;
  edit: string;
};

export const options: SmileOption[] = [
  {
    id: "original",
    enabled: true,
    en: "Original photo",
    es: "Foto original",
    edit: "",
  },
  {
    id: "braces",
    enabled: true,
    en: "Metal braces",
    es: "Brackets metálicos",
    edit: "Add realistic small metal brackets and a thin archwire only on visible teeth. Preserve alignment.",
  },
  {
    id: "alignment",
    enabled: true,
    en: "Straighter smile",
    es: "Sonrisa más alineada",
    edit: "Illustrate modest alignment of visible teeth without changing their shade or shape.",
  },
  {
    id: "composite",
    enabled: true,
    en: "Composite veneers",
    es: "Carillas de resina",
    edit: "Illustrate conservative composite veneers, gently smoothing uneven edges while keeping the natural shade.",
  },
  {
    id: "porcelain",
    enabled: true,
    en: "Porcelain veneers",
    es: "Carillas de porcelana",
    edit: "Illustrate porcelain veneers with slightly brighter enamel, translucent edges and individually shaped teeth.",
  },
  {
    id: "gap",
    enabled: true,
    en: "Missing tooth",
    es: "Diente ausente",
    edit: "Illustrate an implant-supported tooth in one clearly visible missing-tooth gap, matching adjacent teeth. Never show hardware. If ambiguous leave unchanged.",
  },
];

export const active = options.filter((o) => o.enabled);

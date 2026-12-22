// Writes docs/spanish-review.md: every Spanish line of the site beside the English it translates,
// grouped by page, for Dr. Vu's bilingual team to approve. It reads the language files themselves
// (src/lib/content.es.ts, services.es.ts, strings.ts and their English sources), so after a
// correction there, run it again and the document follows:
//
//   node scripts/spanish-review.mjs        (from IdeaDental/; Node 23.6 or later, which reads .ts)
//
// Node reads TypeScript by leaving the types out, but wants file extensions on imports, so the five
// files are copied to a temporary folder with their imports given one first.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(app, "src", "lib");
const tmp = mkdtempSync(join(tmpdir(), "spanish-review-"));
for (const f of ["content", "content.es", "services", "services.es", "strings"]) {
  const src = readFileSync(join(lib, `${f}.ts`), "utf8").replace(/from "\.\/([\w.]+)"/g, 'from "./$1.ts"');
  writeFileSync(join(tmp, `${f}.ts`), src);
}
writeFileSync(join(tmp, "i18n.ts"), "export {};\n"); // strings.ts only takes a type from it
const load = (f) => import(pathToFileURL(join(tmp, `${f}.ts`)).href);
const [en, es, enS, esS, { strings }] = await Promise.all(["content", "content.es", "services", "services.es", "strings"].map(load));
rmSync(tmp, { recursive: true, force: true });

const E = strings.en, S = strings.es;
const PHONE = en.business.phone;
const out = [];
const w = (s = "") => out.push(s);
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/\u00a0/g, " ");
let n = 0;
let prefix = "";
const table = (rows) => {
  w("| # | English | Español |");
  w("|---|---|---|");
  for (const [a, b, note] of rows) {
    n += 1;
    w(`| ${prefix}${n} | ${cell(a)} | ${cell(b)}${note ? ` <br>*Note: ${cell(note)}*` : ""} |`);
  }
  w();
};
const section = (title, p) => {
  w(`## ${title}`);
  w();
  prefix = p;
  n = 0;
};
const sub = (title, intro) => {
  w(`### ${title}`);
  w();
  if (intro) {
    w(intro);
    w();
  }
};
const pairs = (enObj, esObj, keys, notes = {}) => keys.map((k) => [enObj[k], esObj[k], notes[k]]);
const fn = (f, ...args) => f(...args);

// ---------------------------------------------------------------------------------------------
w("# Spanish website: translation review");
w();
w("Every piece of Spanish on the new /es pages, beside the English it translates, grouped by page.");
w("This is for Dr. Vu's bilingual team to approve **before the Spanish pages go live**. Nothing in");
w("Spanish is published until they do.");
w();
w("**How to review.** Read each Spanish line against its English. If a line is fine, leave it. If");
w("not, write the correction with its number (for example *A-12: \"Haga su cita\"*) and send the list");
w("to Sue. Numbers are per section: A-1, A-2, B-1...");
w();
w("**What was asked of the translation.**");
w();
w("- A faithful translation of Dr. Vu's approved English, never new claims. Her rules hold in Spanish");
w("  too: metal braces only (no Invisalign or clear aligners), no teeth whitening, no emergency service,");
w("  no specialist claims, no free or $0 offers, and booking by text or call only (no web form).");
w("- Natural Spanish as spoken by Mexican-American families in Houston, addressing the reader as");
w("  *usted*, as is usual for a doctor's office.");
w("- Prices, the phone number, the address and the hours are the English ones, unchanged. Times are");
w("  written the Spanish way (\"10:00 a.m. – 6:00 p.m.\").");
w("- The hero photo is AI-generated and is never called a patient, in either language. The before and");
w("  after photos are the real, unedited photos; only the words around them are translated.");
w();
w("**Choices the team should confirm.**");
w();
w("- **\"Frenos\"** for braces throughout (\"frenos metálicos\" for metal braces). Many families also say");
w("  \"brackets\"; the service page uses \"brackets\" only for the metal pieces themselves. If the team");
w("  prefers \"brackets\" (or \"braces\") as the main word, it can be changed in one place.");
w("- **\"Dra. Stephanie Vu\"**: in Spanish a woman doctor is *Dra.*, so her name, bio and the lettering");
w("  behind her portrait say \"Dra. Vu\". Dr. Rathi stays \"Dr.\".");
w("- **\"Estimado\"** for the price estimate (common in Texas Spanish; *presupuesto* is the alternative),");
w("  and \"No es una cotización\" for \"Not a quote\".");
w("- **\"Consultorio\"** for the office, **\"Pida una cita\"** for \"Request an Appointment\", and");
w("  **\"Cita\"** for the one-word \"Book\" button in the slim bar on a phone.");
w("- **Patient reviews** are real reviews written in English. On the Spanish page they are shown");
w("  translated, with the line \"Reseña traducida del inglés\" under each one, so nobody reads a");
w("  translation as the patient's own words. The alternative is to show them in English.");
w("- **\"Se habla español\" / \"Hablamos español\"** is kept where it is a sign-like line (footer, marquee,");
w("  FAQ answer), and left out where it would repeat the sentence it ends; those lines carry a note.");
w("- **Proper names** stay in English: The Ohio State University, the American Dental Association,");
w("  the \"New and Emerging Speaker\" and \"Student Achievement Award of Endodontics\" awards, Piezotome");
w("  CUBE, Invisalign, the street address.");
w("- **Short labels where space is tight.** On a 320px phone the appointment panel's buttons say");
w("  \"Escríbanos\" / \"Llámenos\", and the photo viewer's reset button says \"Sin zoom\". On a laptop");
w("  1024–1279px wide, the language button beside the full menu shows \"EN\" / \"ES\" with a globe.");
w();
w("The chat assistant beside the FAQ (CustomGPT) is a separate service: its own screens are not part");
w("of this translation.");
w();
w("---");
w();

// ---------------------------------------------------------------------------------------------
section("A. On every page", "A-");

sub("The language button", "On an English page it says **Español** and leads to the same page in Spanish; on a Spanish page it says **English**. Screen readers hear the longer label.");
table([
  ["English (on Spanish pages)", "Español (on English pages)", "Each is written in its own language on purpose."],
  [E.language.label, S.language.label],
  [`${E.language.code} (laptops 1024–1279px)`, `${S.language.code} (laptops 1024–1279px)`],
]);

sub("Menu");
table(en.nav.map((item, i) => [item.label, es.nav[i].label]));

sub("Header, slim bar and phone menu");
table([
  ...pairs(E.header, S.header, ["request", "book", "openMenu", "closeMenu", "menu", "home"], {
    book: "The one-word appointment button in the slim bar on a phone.",
    home: "Screen-reader name of the logo link.",
  }),
  [fn(E.header.callOrText, PHONE), fn(S.header.callOrText, PHONE)],
  ...pairs(E.header, S.header, ["primaryNav", "stickyNav", "mobileNav"], { primaryNav: "Screen-reader names of the three menus." }),
]);

sub("Phone bar at the foot of the screen (Call · Pricing · Request)");
table([
  ...pairs(E.opening, S.opening, ["skip"]),
  ...pairs(E.actionBar, S.actionBar, ["call", "pricing", "request"]),
  [fn(E.actionBar.callLabel, PHONE), fn(S.actionBar.callLabel, PHONE), "Screen-reader label."],
]);

sub("Appointment panel (opens from every appointment button)");
table([
  [`${en.business.name} · Houston, TX`, `${es.business.name} · Houston, TX`],
  ...pairs(E.appointment, S.appointment, ["title", "intro", "text", "call", "computer", "copy", "copied"], {
    intro: "\"Hablamos español.\" left out: the sentence already says it, in Spanish.",
  }),
  [fn(E.appointment.today, en.hours[1].day) + en.hours[1].time + " · " + en.hours[1].note, fn(S.appointment.today, es.hours[1].day) + es.hours[1].time + " · " + es.hours[1].note],
  ...pairs(E.appointment, S.appointment, ["directions", "details", "close"]),
  [E.appointment.message, S.appointment.message, "The text message the \"Text us\" button starts."],
]);

sub("Office hours (footer and appointment panel)");
table(en.hours.map((h, i) => [`${h.day}: ${h.time}${h.note ? ` (${h.note})` : ""}`, `${es.hours[i].day}: ${es.hours[i].time}${es.hours[i].note ? ` (${es.hours[i].note})` : ""}`]));

sub("Price list (homepage Pricing section and the pricing panel behind the phone bar)", "The prices are the English ones; only \"From\" becomes \"Desde\".");
table([
  ...en.pricing.map((p, i) => [`${p.item}: ${p.price}${p.note ? ` (${p.note})` : ""}`, `${es.pricing[i].item}: ${es.pricing[i].price}${es.pricing[i].note ? ` (${es.pricing[i].note})` : ""}`]),
  [en.pricingDisclaimer, es.pricingDisclaimer],
  [en.insurance, es.insurance],
]);

sub("Price list and estimate: buttons and labels");
const sampleList = "Filling, Braces", sampleListEs = "Empaste, Frenos", total = "$2,750 – $5,750+";
table([
  ...pairs(E.priceTable, S.priceTable, ["treatment", "price", "add", "estimate", "remove"], { add: "Column title on a phone (\"Estimate\" on a computer)." }),
  [fn(E.priceTable.inEstimate, 2), fn(S.priceTable.inEstimate, 2)],
  [fn(E.priceTable.addTo, en.pricing[4].item), fn(S.priceTable.addTo, es.pricing[4].item), "Screen-reader labels of the + and − buttons."],
  [fn(E.priceTable.addAnother, en.pricing[4].item), fn(S.priceTable.addAnother, es.pricing[4].item)],
  [fn(E.priceTable.removeOne, en.pricing[4].item), fn(S.priceTable.removeOne, es.pricing[4].item)],
  ...pairs(E.pricing, S.pricing, ["caption", "yourEstimate", "estimateNote", "textList", "copy", "copied", "clear"]),
  [fn(E.estimate.message, sampleList, total), fn(S.estimate.message, sampleListEs, total), "The text message \"Text this list\" fills in (example)."],
]);

sub("Pricing panel (the Pricing button of the phone bar)");
table([
  ...pairs(E.sheet, S.sheet, ["title", "close", "search", "clearSearch"]),
  [fn(E.sheet.found, 3), fn(S.sheet.found, 3), "Read out by screen readers while searching."],
  [fn(E.sheet.noMatch, "xyz"), fn(S.sheet.noMatch, "xyz")],
  ...pairs(E.sheet, S.sheet, ["full"]),
  [fn(E.sheet.total, 2), fn(S.sheet.total, 2)],
  ...pairs(E.sheet, S.sheet, ["clear", "clearEstimate", "notAQuote", "tapPlus", "request"]),
]);

sub("Footer and contact section");
table([
  ...pairs(E.footer, S.footer, ["heading", "intro", "request", "address", "directions", "phone", "fax", "hours", "languages"]),
  [fn(E.footer.languagesValue, en.business.languages), fn(S.footer.languagesValue, es.business.languages), "\"(se habla español)\" left out in Spanish: it would repeat itself."],
  ...pairs(E.footer, S.footer, ["dentist", "dentistValue", "about", "careBy", "visit", "explore", "services"]),
  ...E.footer.serviceList.map((s, i) => [s.label, S.footer.serviceList[i].label]),
  [fn(E.footer.rights, 2026, "Idea Dental"), fn(S.footer.rights, 2026, "Idea Dental")],
  ...pairs(E.footer, S.footer, ["spanish"]),
  [fn(E.footer.home, "Idea Dental"), fn(S.footer.home, "Idea Dental"), "Screen-reader labels."],
  [fn(E.footer.map, "Idea Dental, 216 W Little York Road, Suite B, Houston, TX 77076"), fn(S.footer.map, "Idea Dental, 216 W Little York Road, Suite B, Houston, TX 77076")],
]);

// ---------------------------------------------------------------------------------------------
section("B. Search results: page titles and descriptions", "B-");
w("What Google shows for each page, and the browser tab's title.");
w();
const meta = (label, a, b) => [
  [`${label}, title: ${a.title}`, b.title],
  [`${label}, description: ${a.description}`, b.description],
];
table([
  ...meta("Homepage", E.meta.home, S.meta.home),
  ...meta("FAQ page", E.meta.faq, S.meta.faq),
  ...meta("Before & After page", E.meta.beforeAfter, S.meta.beforeAfter),
  ...Object.keys(enS.servicePages).flatMap((slug) =>
    meta(`${enS.servicePages[slug].name} page`, { title: enS.servicePages[slug].metaTitle, description: enS.servicePages[slug].metaDescription }, { title: esS.servicePages[slug].metaTitle, description: esS.servicePages[slug].metaDescription }),
  ),
]);

// ---------------------------------------------------------------------------------------------
section("C. Homepage (/es)", "C-");

sub("Top of the page (hero)");
table([
  [en.hero.headline.join(" "), es.hero.headline.join(" ")],
  [en.hero.body, es.hero.body],
  [`${en.reviewSummary.rating} · ${en.reviewSummary.count}`, `${es.reviewSummary.rating} · ${es.reviewSummary.count}`],
  [E.hero.call, S.hero.call, "The call button on a phone; on a computer it says the line below."],
  [fn(E.header.callOrText, PHONE), fn(S.header.callOrText, PHONE)],
  [E.hero.alt, S.hero.alt, "Description of the photo for screen readers. The photo is AI-generated and never called a patient."],
  [E.hero.photos, S.hero.photos, "Screen-reader labels of the photo dots."],
  ...E.hero.labels.map((l, i) => [fn(E.hero.photo, i + 1, 3, l), fn(S.hero.photo, i + 1, 3, S.hero.labels[i])]),
  [E.hero.pause, S.hero.pause],
  [E.hero.play, S.hero.play],
]);

sub("About");
table([[en.about.intro, es.about.intro], [en.about.philosophy, es.about.philosophy]]);

sub("Services");
table([
  [E.services.heading.join(" "), S.services.heading.join(" ")],
  [en.about.underOneRoof, es.about.underOneRoof],
  [E.header.request, S.header.request],
  ...en.services.flatMap((s, i) => {
    const t = es.services[i];
    return [
      [s.label, t.label],
      [s.description, t.description, i === 1 ? "\"jóvenes\" for teens, so the card's two lines hold it on a phone." : undefined],
      [s.cta.label, t.cta.label],
      [s.alt, t.alt, "Photo description for screen readers."],
    ];
  }),
]);

sub("Why patients choose Idea Dental");
table([
  [en.whyUs.eyebrow, es.whyUs.eyebrow],
  [en.whyUs.heading, es.whyUs.heading],
  ...en.whyUs.reasons.flatMap((r, i) => [
    [r.title, es.whyUs.reasons[i].title],
    [r.body, es.whyUs.reasons[i].body, i === 1 ? "\"Se habla español.\" left out: the sentence already says it." : undefined],
  ]),
]);

sub("Doctors");
table([
  [E.doctors.eyebrow, S.doctors.eyebrow],
  [E.doctors.heading.join(" "), S.doctors.heading.join(" ")],
  [en.intros.doctors, es.intros.doctors],
  ...en.doctors.flatMap((d, i) => {
    const t = es.doctors[i];
    return [
      [d.name, t.name],
      [d.credentials, t.credentials],
      [d.behind.words.join(" "), t.behind.words.join(" "), "The large lettering behind the portrait (computers only)."],
      [fn(E.doctors.portrait, d.name), fn(S.doctors.portrait, t.name), "Photo description for screen readers."],
      ...d.bio.map((p, j) => [p, t.bio[j]]),
    ];
  }),
  [E.doctors.more, S.doctors.more],
  [E.doctors.less, S.doctors.less],
]);

sub("Technology");
table([
  [E.technology.eyebrow, S.technology.eyebrow],
  [E.technology.heading, S.technology.heading],
  [en.intros.technology, es.intros.technology],
  ...en.technology.flatMap((t, i) => [
    [t.title, es.technology[i].title],
    [t.description, es.technology[i].description],
    [fn(E.technology.play, t.video.title), fn(S.technology.play, es.technology[i].video.title), "Screen-reader label of the video."],
  ]),
  [E.header.request, S.header.request],
  [E.technology.spanish, S.technology.spanish],
  [E.technology.marquee, S.technology.marquee, "Screen-reader name of the moving list below."],
  ...en.features.map((f, i) => [f, es.features[i]]),
]);

sub("Insurance & pricing", "The price list itself is in section A.");
table([
  [E.pricing.eyebrow, S.pricing.eyebrow],
  [E.pricing.heading, S.pricing.heading],
  ...en.pricingNotes.flatMap((p, i) => [
    [p.title, es.pricingNotes[i].title, i === 1 ? "\"Sin sorpresas\" was avoided: it would promise no surprise costs." : undefined],
    [p.body, es.pricingNotes[i].body],
  ]),
  [E.pricing.textToBook, S.pricing.textToBook],
]);

sub("Patient reviews", "Real reviews, written in English. Shown translated, with the note below under each.");
table([
  [E.reviews.eyebrow, S.reviews.eyebrow],
  [E.reviews.intro, S.reviews.intro],
  ...en.testimonials.flatMap((t, i) => [
    [`${t.name}: ${t.headline}`, `${es.testimonials[i].name}: ${es.testimonials[i].headline}`],
    [t.body, es.testimonials[i].body],
  ]),
  [E.reviews.patient, S.reviews.patient],
  ["(nothing)", S.reviews.translated, "Spanish only: says the review is a translation."],
  [E.reviews.previous, S.reviews.previous, "Screen-reader labels of the arrows."],
  [E.reviews.next, S.reviews.next],
  [E.reviews.region, S.reviews.region],
]);

sub("Frequently asked questions (homepage part)", "The homepage shows the first six questions of the FAQ list; their text is in section D.");
table([
  [E.faq.eyebrow, S.faq.eyebrow],
  [E.faq.heading.join(" "), S.faq.heading.join(" ")],
  [E.faq.intro, S.faq.intro],
  [E.faq.more, S.faq.more],
  [E.faq.askTitle, S.faq.askTitle],
  [E.faq.askBody, S.faq.askBody],
]);

// ---------------------------------------------------------------------------------------------
section("D. FAQ page (/es/faq)", "D-");
table([
  [fn(E.faqPage.count, en.faqs.length), fn(S.faqPage.count, es.faqs.length)],
  [E.faqPage.title, S.faqPage.title],
  [E.faqPage.intro, S.faqPage.intro],
]);
sub("All questions and answers", "Each question, then its answer. The first six also appear on the homepage; some appear on the service pages.");
table(en.faqs.flatMap((f, i) => [[f.q, es.faqs[i].q], [f.a, es.faqs[i].a]]));

// ---------------------------------------------------------------------------------------------
section("E. Before & After page (/es/before-after) and the photo viewer", "E-");
table([
  [fn(E.galleryPage.count, en.results.length), fn(S.galleryPage.count, es.results.length)],
  [E.galleryPage.title, S.galleryPage.title],
  [en.intros.results, es.intros.results],
]);
sub("The cases", "Each card shows the treatment, the time after treatment when there is one, and the kind of care.");
let noted = false;
table(
  en.results.map((r, i) => {
    const t = es.results[i];
    const note = r.timing && !noted ? ((noted = true), "\"a los 9 meses\" rather than \"9 meses después\": the viewer labels the photo \"Después · …\".") : undefined;
    return [[r.treatment, r.timing, r.category].filter(Boolean).join(" · "), [t.treatment, t.timing, t.category].filter(Boolean).join(" · "), note];
  }),
);
sub("Photo labels and the full-screen viewer");
const r0 = en.results[0], t0 = es.results[0];
table([
  [fn(E.casePhoto.enlarge, fn(E.casePhoto.name, r0.treatment, r0.timing)), fn(S.casePhoto.enlarge, fn(S.casePhoto.name, t0.treatment, t0.timing)), "Screen-reader label of each photo."],
  [E.viewer.before, S.viewer.before],
  [`${E.viewer.after} · ${r0.timing}`, `${S.viewer.after} · ${t0.timing}`],
  [`${r0.category} · ${fn(E.viewer.position, 1, 9)}`, `${t0.category} · ${fn(S.viewer.position, 1, 9)}`],
  [fn(E.viewer.reset, "1.5"), fn(S.viewer.reset, "1.5"), "Space for a few letters only on a 320px phone; the screen-reader label below gives the zoom."],
  [fn(E.viewer.resetLabel, "1.5"), fn(S.viewer.resetLabel, "1.5")],
  ...pairs(E.viewer, S.viewer, ["close", "previous", "next", "zoom", "zoomIn", "zoomOut"]),
]);

// ---------------------------------------------------------------------------------------------
section("F. Service pages (/es/services/…)", "F-");
sub("On all three", "The address after the doctor's line is unchanged.");
table([
  [E.servicePage.kicker, S.servicePage.kicker],
  [E.header.request, S.header.request],
  [E.servicePage.prices, S.servicePage.prices],
  [E.servicePage.cost, S.servicePage.cost],
  [E.servicePage.results, S.servicePage.results],
  [E.servicePage.gallery, S.servicePage.gallery],
  [`${E.servicePage.careBy} ${E.servicePage.doctor}. ${E.servicePage.team}`, `${S.servicePage.careBy} ${S.servicePage.doctor}. ${S.servicePage.team}`],
  [enS.costLine, esS.costLine],
  [E.servicePage.related, S.servicePage.related],
  [E.servicePage.pricesCaption, S.servicePage.pricesCaption, "Screen-reader caption of the price table."],
]);
for (const slug of Object.keys(enS.servicePages)) {
  const a = enS.servicePages[slug], b = esS.servicePages[slug];
  sub(`${a.name} (/es/services/${slug})`, "The prices, photos and questions shown are the same as on the English page; the questions' Spanish is in section D.");
  const rows = [
    [a.h1, b.h1],
    [a.lead, b.lead],
  ];
  a.sections.forEach((s, i) => {
    const t = b.sections[i];
    rows.push([s.heading, t.heading]);
    (s.paragraphs ?? []).forEach((p, j) => rows.push([p, t.paragraphs[j]]));
    (s.bullets ?? []).forEach((p, j) => rows.push([p, t.bullets[j]]));
    (s.steps ?? []).forEach((p, j) => rows.push([p, t.steps[j], j === 0 ? "Each step's first sentence is set in bold." : undefined]));
  });
  rows.push([a.cost.intro, b.cost.intro]);
  rows.push([fn(E.servicePage.faqTitle, a.name), b.faqTitle]);
  a.related.forEach((r, i) => rows.push([r.label, b.related[i].label]));
  table(rows);
}

// ---------------------------------------------------------------------------------------------
section("G. Not shown on the site today", "G-");
w("Translated so the Spanish is ready if these ever appear; nothing to check urgently.");
w();
table([
  [en.business.locationNote, es.business.locationNote],
  ...en.services.filter((s) => s.treatments.length).map((s) => [s.treatments.join(", "), es.services.find((t) => t.key === s.key).treatments.join(", ")]),
]);

w("---");
w();
w("*Made by scripts/spanish-review.mjs from the site's language files (src/lib/content.es.ts,");
w("services.es.ts, strings.ts). The structured data search engines read on the Spanish pages is");
w("built from the same lines: the price list and the FAQ above.*");

const target = join(app, "docs", "spanish-review.md");
writeFileSync(target, out.join("\n") + "\n");
console.log(`Wrote ${target}`);

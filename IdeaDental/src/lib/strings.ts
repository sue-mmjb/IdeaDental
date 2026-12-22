// The words the components themselves carry (buttons, labels, screen-reader names, page titles),
// in both languages. The practice's content (services, prices, FAQ...) is in content.ts and
// content.es.ts. The Spanish follows the same rules as there, and waits for Dr. Vu's bilingual
// team like the rest: docs/spanish-review.md lists every line beside its English.

import { heroSlides } from "./content";
import type { Lang } from "./i18n";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const en = {
  /** This language's own name, as the language button shows it on the other language's pages. */
  language: {
    name: "English",
    /** Where there is room for two letters only (beside the full menu on a small laptop). */
    code: "EN",
    label: "English: view this page in English",
  },

  meta: {
    home: {
      title: "Dentist in Houston, TX | Idea Dental: Affordable, Bilingual Dental Care",
      description:
        "Idea Dental is a bilingual family dentist in Houston, TX. Metal braces, dental implants, veneers and general care. 4.9★ from 119 reviews. Payment plans for treatment spread over multiple visits. Call (832) 664-8640.",
    },
    faq: {
      title: "Patient FAQs | Idea Dental, Houston TX",
      description:
        "Answers to common questions about Idea Dental's hours, prices, insurance, payment plans, braces, implants, veneers and your first visit.",
    },
    beforeAfter: {
      title: "Before & After Gallery | Idea Dental, Houston TX",
      description:
        "Real patient results from Idea Dental in Houston: braces, implants, veneers, dentures, fillings and cleanings, before and after.",
    },
  },

  header: {
    home: "Idea Dental home",
    primaryNav: "Primary",
    stickyNav: "Primary, sticky",
    mobileNav: "Mobile",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    request: "Request an Appointment",
    /** The appointment button in the slim bar on a phone, where there is room for one word. */
    book: "Book",
    callOrText: (phone: string) => `Call or text ${phone}`,
  },

  /** The opening scene on a computer (components/intro). */
  opening: { skip: "Skip" },

  /** The bar at the foot of a phone screen. */
  actionBar: {
    call: "Call",
    callLabel: (phone: string) => `Call ${phone}`,
    pricing: "Pricing",
    request: "Request Appointment",
    /** The round logo has no words of its own. */
    chatLabel: "Chat: ask a question",
  },

  /** The panel behind the Chat button. What it says about the assistant is faq.askBody. */
  chat: {
    title: "Ask Idea Dental",
    close: "Close the chat",
    loading: "Opening the chat…",
    failed: "The chat did not open. Please text or call the office.",
  },

  hero: {
    /** Photo 1 is AI-generated, so it is never called a patient. */
    alt: "A young woman smiling during a dental checkup",
    call: "Call",
    photos: "Hero photos",
    photo: (i: number, n: number, label: string) => `Photo ${i} of ${n}: ${label}`,
    /** One per photo, in order: what each dot of the slideshow names. */
    labels: [heroSlides.first, ...heroSlides.more.map((slide) => slide.label)] as string[],
    pause: "Pause the photos",
    play: "Play the photos",
  },

  services: {
    heading: ["One office.", "Every stage of your smile."],
  },

  doctors: {
    eyebrow: "Meet Our Doctors",
    heading: ["The Doctors Behind", "Your Care"],
    portrait: (name: string) => `Portrait of ${name}`,
    more: "Read full bio",
    less: "Show less",
  },

  technology: {
    eyebrow: "Technology",
    heading: "Advanced Dental Technology",
    spanish: "Hablamos Español",
    marquee: "What to expect at Idea Dental",
    play: (title: string) => `Play the video: ${title}, on YouTube`,
  },

  pricing: {
    eyebrow: "Insurance & Pricing",
    heading: "Our Prices",
    textToBook: "Text to Book",
    caption: "Treatments we quote. Add treatments to build an estimate.",
    yourEstimate: "Your estimate",
    estimateNote: "Added up from the prices above. Not a quote: final pricing is confirmed after the dentist evaluates your teeth.",
    textList: "Text this list",
    copy: "Copy",
    copied: "Copied",
    clear: "Clear",
  },

  /** The price list's own words, in the Pricing section and the pricing panel alike. */
  priceTable: {
    treatment: "Treatment",
    price: "Price",
    add: "Add",
    estimate: "Estimate",
    addTo: (item: string) => `Add ${item} to estimate`,
    addAnother: (item: string) => `Add another ${item}`,
    removeOne: (item: string) => `Remove one ${item}`,
    inEstimate: (n: number) => `${n} in estimate`,
    remove: "Remove",
  },

  /** The estimate's total and the text message it fills in (lib/estimate.ts). */
  estimate: {
    from: "From ",
    message: (list: string, total: string) =>
      `Hi Idea Dental, I'd like to request an appointment. I'm interested in: ${list}. Website estimate: ${total}.`,
  },

  /** The price panel behind the Pricing button of the phone bar. */
  sheet: {
    title: "Our Prices",
    close: "Close prices",
    search: "Search treatments",
    clearSearch: "Clear search",
    found: (n: number) => `${plural(n, "treatment", "treatments")} found`,
    noMatch: (query: string) => `No treatments match “${query}”.`,
    full: "View Full Pricing",
    total: (n: number) => `Estimated total · ${plural(n, "treatment", "treatments")}`,
    clearEstimate: "Clear estimate",
    clear: "Clear",
    notAQuote: "Not a quote: final pricing is confirmed after the dentist evaluates your teeth.",
    tapPlus: "Tap + to add up an estimated total.",
    request: "Request Appointment",
  },

  reviews: {
    carousel: "carousel",
    region: "Patient reviews",
    eyebrow: "Patient Reviews",
    intro: "See why Houston patients choose Idea Dental for affordable, compassionate dental care.",
    patient: "Idea Dental patient",
    /** Said under each review where the review is shown in a language other than the one it was written in. */
    translated: "",
    previous: "Previous",
    next: "Next",
  },

  faq: {
    eyebrow: "FAQs",
    heading: ["Got Questions?", "We’re Here to Help."],
    intro: "Quick answers about our hours, prices, insurance, payment and what to expect at your first visit.",
    more: "See more questions",
    askTitle: "Still have a question? Ask Idea Dental.",
    askBody:
      "Our assistant answers questions about treatments, insurance and payment any time. For appointments, text or call the office.",
  },

  footer: {
    heading: "Your smile starts here.",
    intro: "Request an appointment, or call and speak to our bilingual team.",
    request: "Request an appointment",
    address: "Address",
    directions: "Get directions",
    phone: "Phone",
    fax: "Fax",
    hours: "Hours",
    languages: "Languages",
    languagesValue: (languages: string) => `${languages} (se habla español)`,
    dentist: "Dentist",
    dentistValue: "Dr. Stephanie Vu, DDS",
    home: (name: string) => `${name} home`,
    about: "Idea Dental is a family and cosmetic dental practice in North Houston, providing personalized care in English and Spanish.",
    careBy: "Care provided by Dr. Stephanie Vu, DDS.",
    visit: "Visit",
    map: (place: string) => `${place}: open in Google Maps`,
    explore: "Explore",
    services: "Services",
    /** Every service is a link: the three with a page go there, the rest to the price list, where each is a row. */
    serviceList: [
      { label: "Dental implants", href: "/services/dental-implants" },
      { label: "Metal braces", href: "/services/braces" },
      { label: "Veneers", href: "/services/veneers" },
      { label: "Cleanings", href: "/#pricing" },
      { label: "Deep cleanings", href: "/#pricing" },
      { label: "Perio maintenance", href: "/#pricing" },
      { label: "Fillings & crowns", href: "/#pricing" },
      { label: "Root canals", href: "/#pricing" },
      { label: "Extractions & bone grafts", href: "/#pricing" },
      { label: "Dentures & partials", href: "/#pricing" },
    ],
    rights: (year: number, name: string) => `© ${year} ${name} · Houston, Texas · All rights reserved.`,
    spanish: "Hablamos Español",
  },

  appointment: {
    message: "Hi Idea Dental, I'd like to request an appointment.",
    title: "Request an appointment",
    intro: "We book by text or phone, in English or Spanish. Hablamos español.",
    text: "Text us",
    call: "Call us",
    computer: "On a computer? Text or call this number from your phone.",
    copy: "Copy",
    copied: "Copied",
    today: (day: string) => `Today, ${day}: `,
    directions: "Get directions",
    details: "All office hours and details",
    close: "Close",
  },

  /** The full-screen before and after viewer. */
  viewer: {
    before: "Before",
    after: "After",
    position: (i: number, n: number) => `${i} of ${n}`,
    close: "Close photo",
    previous: "Previous case",
    next: "Next case",
    zoom: "Zoom",
    zoomOut: "Zoom out",
    zoomIn: "Zoom in",
    resetLabel: (level: string) => `Reset zoom, now ${level} times`,
    reset: (level: string) => `Reset ${level}×`,
  },

  /** A before and after photo in a grid. */
  casePhoto: {
    name: (treatment: string, timing?: string) => `${treatment} before and after${timing ? `, ${timing}` : ""}`,
    enlarge: (name: string) => `Enlarge photo: ${name}`,
  },

  faqPage: {
    count: (n: number) => `FAQs · ${n} questions`,
    title: "Got Questions? We’re Here to Help.",
    intro: "Hours, prices, insurance, payment and what to expect at your first visit. Can’t find it here? Text or call the office.",
  },

  galleryPage: {
    count: (n: number) => `Patient results · ${n} cases`,
    title: "Before & After Gallery",
  },

  servicePage: {
    kicker: "Idea Dental · Houston, TX · Se habla español",
    prices: "See our prices",
    cost: "Cost & payment",
    pricesCaption: "Prices",
    results: "Real patient results",
    gallery: "See the full gallery →",
    careBy: "Care provided by",
    doctor: "Dr. Stephanie Vu, DDS",
    team: "Bilingual team, English and Spanish.",
    faqTitle: (name: string) => `Common questions about ${name.toLowerCase()}`,
    related: "Related:",
  },
};

export type Strings = typeof en;

const es: Strings = {
  language: {
    name: "Español",
    code: "ES",
    label: "Español: ver esta página en español",
  },

  meta: {
    home: {
      title: "Dentista en Houston, TX | Idea Dental: atención dental accesible y bilingüe",
      description:
        "Idea Dental es un dentista familiar bilingüe en Houston, TX. Frenos metálicos, implantes dentales, carillas y atención general. 4.9★ en 119 reseñas. Planes de pago para tratamientos repartidos en varias visitas. Llame al (832) 664-8640.",
    },
    faq: {
      title: "Preguntas frecuentes | Idea Dental, Houston TX",
      description:
        "Respuestas a preguntas comunes sobre el horario, los precios, los seguros y los planes de pago de Idea Dental, los frenos, los implantes, las carillas y su primera visita.",
    },
    beforeAfter: {
      title: "Galería de antes y después | Idea Dental, Houston TX",
      description:
        "Resultados reales de pacientes de Idea Dental en Houston: frenos, implantes, carillas, dentaduras, empastes y limpiezas, antes y después.",
    },
  },

  header: {
    home: "Idea Dental: página de inicio",
    primaryNav: "Principal",
    stickyNav: "Principal, fija",
    mobileNav: "Móvil",
    menu: "Menú",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    request: "Pida una cita",
    book: "Cita",
    callOrText: (phone: string) => `Llame o envíe un texto al ${phone}`,
  },

  opening: { skip: "Saltar" },

  actionBar: {
    call: "Llamar",
    callLabel: (phone: string) => `Llamar al ${phone}`,
    pricing: "Precios",
    request: "Pida una cita",
    chatLabel: "Chat: haga una pregunta",
  },

  chat: {
    title: "Pregúntele a Idea Dental",
    close: "Cerrar el chat",
    loading: "Abriendo el chat…",
    failed: "El chat no se abrió. Envíe un mensaje de texto o llame al consultorio.",
  },

  hero: {
    alt: "Una joven sonriendo durante una revisión dental",
    call: "Llamar",
    photos: "Fotos de portada",
    photo: (i: number, n: number, label: string) => `Foto ${i} de ${n}: ${label}`,
    labels: ["Una joven sonriendo en el dentista", "El consultorio", "Una sonrisa sana"],
    pause: "Pausar las fotos",
    play: "Reproducir las fotos",
  },

  services: {
    heading: ["Un consultorio.", "Cada etapa de su sonrisa."],
  },

  doctors: {
    eyebrow: "Conozca a nuestros doctores",
    heading: ["Los doctores detrás", "de su atención"],
    portrait: (name: string) => `Retrato ${name.startsWith("Dra.") ? "de la" : "del"} ${name}`,
    more: "Leer biografía completa",
    less: "Mostrar menos",
  },

  technology: {
    eyebrow: "Tecnología",
    heading: "Tecnología dental avanzada",
    spanish: "Hablamos español",
    marquee: "Qué encontrará en Idea Dental",
    play: (title: string) => `Ver el video: ${title}, en YouTube`,
  },

  pricing: {
    eyebrow: "Seguros y precios",
    heading: "Nuestros precios",
    textToBook: "Pida su cita por texto",
    caption: "Tratamientos con precio. Agregue tratamientos para calcular un estimado.",
    yourEstimate: "Su estimado",
    estimateNote:
      "Suma de los precios de arriba. No es una cotización: el precio final se confirma después de que el dentista evalúe sus dientes.",
    textList: "Enviar esta lista por texto",
    copy: "Copiar",
    copied: "Copiado",
    clear: "Borrar",
  },

  priceTable: {
    treatment: "Tratamiento",
    price: "Precio",
    add: "Sumar",
    estimate: "Estimado",
    addTo: (item: string) => `Agregar al estimado: ${item}`,
    addAnother: (item: string) => `Agregar otro: ${item}`,
    removeOne: (item: string) => `Quitar uno: ${item}`,
    inEstimate: (n: number) => `${n} en el estimado`,
    remove: "Quitar",
  },

  estimate: {
    from: "Desde ",
    message: (list: string, total: string) =>
      `Hola, Idea Dental. Me gustaría pedir una cita. Me interesa: ${list}. Estimado del sitio web: ${total}.`,
  },

  sheet: {
    title: "Nuestros precios",
    close: "Cerrar precios",
    search: "Buscar tratamientos",
    clearSearch: "Borrar búsqueda",
    found: (n: number) => (n === 1 ? "1 tratamiento encontrado" : `${n} tratamientos encontrados`),
    noMatch: (query: string) => `Ningún tratamiento coincide con “${query}”.`,
    full: "Ver todos los precios",
    total: (n: number) => `Total estimado · ${plural(n, "tratamiento", "tratamientos")}`,
    clearEstimate: "Borrar estimado",
    clear: "Borrar",
    notAQuote: "No es una cotización: el precio final se confirma después de que el dentista evalúe sus dientes.",
    tapPlus: "Toque + para sumar un total estimado.",
    request: "Pida una cita",
  },

  reviews: {
    carousel: "carrusel",
    region: "Reseñas de pacientes",
    eyebrow: "Reseñas de pacientes",
    intro: "Vea por qué los pacientes de Houston eligen Idea Dental para recibir atención dental accesible y compasiva.",
    patient: "Paciente de Idea Dental",
    translated: "Reseña traducida del inglés",
    previous: "Anterior",
    next: "Siguiente",
  },

  faq: {
    eyebrow: "Preguntas frecuentes",
    heading: ["¿Tiene preguntas?", "Estamos aquí para ayudarle."],
    intro: "Respuestas rápidas sobre nuestro horario, precios, seguros, pagos y qué esperar en su primera visita.",
    more: "Ver más preguntas",
    askTitle: "¿Todavía tiene una pregunta? Pregúntele a Idea Dental.",
    askBody:
      "Nuestro asistente responde preguntas sobre tratamientos, seguros y pagos a cualquier hora. Para hacer una cita, envíe un mensaje de texto o llame al consultorio.",
  },

  footer: {
    heading: "Su sonrisa empieza aquí.",
    intro: "Pida una cita, o llame y hable con nuestro equipo bilingüe.",
    request: "Pida una cita",
    address: "Dirección",
    directions: "Cómo llegar",
    phone: "Teléfono",
    fax: "Fax",
    hours: "Horario",
    languages: "Idiomas",
    languagesValue: (languages: string) => languages,
    dentist: "Dentista",
    dentistValue: "Dra. Stephanie Vu, DDS",
    home: (name: string) => `${name}: página de inicio`,
    about:
      "Idea Dental es un consultorio dental familiar y estético en el norte de Houston, con atención personalizada en inglés y en español.",
    careBy: "Atención a cargo de la Dra. Stephanie Vu, DDS.",
    visit: "Visítenos",
    map: (place: string) => `${place}: abrir en Google Maps`,
    explore: "Explorar",
    services: "Servicios",
    serviceList: [
      { label: "Implantes dentales", href: "/services/dental-implants" },
      { label: "Frenos metálicos", href: "/services/braces" },
      { label: "Carillas", href: "/services/veneers" },
      { label: "Limpiezas", href: "/#pricing" },
      { label: "Limpiezas profundas", href: "/#pricing" },
      { label: "Mantenimiento periodontal", href: "/#pricing" },
      { label: "Empastes y coronas", href: "/#pricing" },
      { label: "Tratamientos de conducto", href: "/#pricing" },
      { label: "Extracciones e injertos óseos", href: "/#pricing" },
      { label: "Dentaduras y parciales", href: "/#pricing" },
    ],
    rights: (year: number, name: string) => `© ${year} ${name} · Houston, Texas · Todos los derechos reservados.`,
    spanish: "Hablamos español",
  },

  appointment: {
    message: "Hola, Idea Dental. Me gustaría pedir una cita.",
    title: "Pida una cita",
    intro: "Hacemos las citas por mensaje de texto o por teléfono, en inglés o en español.",
    // Short, so both fit side by side on a 320px phone; the line above says it is by text.
    text: "Escríbanos",
    call: "Llámenos",
    computer: "¿Está en una computadora? Envíe un texto o llame a este número desde su celular.",
    copy: "Copiar",
    copied: "Copiado",
    today: (day: string) => `Hoy, ${day.toLowerCase()}: `,
    directions: "Cómo llegar",
    details: "Todo el horario y los datos del consultorio",
    close: "Cerrar",
  },

  viewer: {
    before: "Antes",
    after: "Después",
    position: (i: number, n: number) => `${i} de ${n}`,
    close: "Cerrar foto",
    previous: "Caso anterior",
    next: "Caso siguiente",
    zoom: "Zoom",
    zoomOut: "Alejar",
    zoomIn: "Acercar",
    resetLabel: (level: string) => `Quitar el zoom, ahora a ${level} veces`,
    // No room for a longer word and the level on a 320px phone; the level is in the label above.
    reset: () => "Sin zoom",
  },

  casePhoto: {
    name: (treatment: string, timing?: string) => `${treatment}, antes y después${timing ? `, ${timing}` : ""}`,
    enlarge: (name: string) => `Ampliar foto: ${name}`,
  },

  faqPage: {
    count: (n: number) => `Preguntas frecuentes · ${n} preguntas`,
    title: "¿Tiene preguntas? Estamos aquí para ayudarle.",
    intro:
      "Horario, precios, seguros, pagos y qué esperar en su primera visita. ¿No encuentra lo que busca? Envíe un mensaje de texto o llame al consultorio.",
  },

  galleryPage: {
    count: (n: number) => `Resultados de pacientes · ${n} casos`,
    title: "Galería de antes y después",
  },

  servicePage: {
    kicker: "Idea Dental · Houston, TX · Hablamos español",
    prices: "Vea nuestros precios",
    cost: "Costo y pago",
    pricesCaption: "Precios",
    results: "Resultados reales de pacientes",
    gallery: "Ver toda la galería →",
    careBy: "Atención a cargo de la",
    doctor: "Dra. Stephanie Vu, DDS",
    team: "Equipo bilingüe, inglés y español.",
    faqTitle: (name: string) => `Preguntas comunes sobre ${name.toLowerCase()}`,
    related: "Vea también:",
  },
};

export const strings: Record<Lang, Strings> = { en, es };

// Spanish for the visitor-facing text in content.ts, shown on the /es pages.
//
// A faithful translation of the approved English, never new claims. Dr. Vu's rules hold here too:
// metal braces only (no Invisalign, no clear aligners), no teeth whitening, no emergency service,
// no specialist claims, no free / $0 offers, and booking by text or call only. Written for
// Mexican-American families in Houston, addressing the reader as "usted".
//
// Only words are written here. Photos, links, prices, the phone number, the address and the hours
// come from content.ts, so the two languages cannot drift apart. Each Spanish entry is matched to
// its English one by a key (the English question, the treatment, the day...): a new English entry
// with no Spanish, or Spanish left over for an English entry that is gone, stops the build.
//
// Nothing here goes live before Dr. Vu's bilingual team approves it: see docs/spanish-review.md.

import * as en from "./content";
import type { PriceRow, Result, ServiceCategory, TechItem } from "./content";

type Over<T> = { [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? Partial<T[K]> : T[K] };

/** The English list with the Spanish laid over each entry, matched by `id`. */
function translate<T extends object>(english: readonly T[], id: (item: T) => string, spanish: Record<string, Over<T>>): T[] {
  const ids = english.map(id);
  const stale = Object.keys(spanish).filter((k) => !ids.includes(k));
  if (stale.length) throw new Error(`content.es.ts: Spanish for English entries that no longer exist: ${stale.join(", ")}`);
  return english.map((item) => {
    const es = spanish[id(item)];
    if (!es) throw new Error(`content.es.ts: no Spanish for "${id(item)}"`);
    const out = { ...item } as Record<string, unknown>;
    for (const [k, v] of Object.entries(es)) {
      const was = out[k];
      // One level deep, so a video keeps its id when only its title is translated.
      out[k] = was && typeof was === "object" && !Array.isArray(was) && v && typeof v === "object" && !Array.isArray(v) ? { ...was, ...v } : v;
    }
    return out as T;
  });
}

/** A list translated line for line, in the English order. */
function inOrder<T>(english: readonly unknown[], spanish: T[], name: string): T[] {
  if (spanish.length !== english.length) throw new Error(`content.es.ts: ${name} has ${spanish.length} lines, the English ${english.length}`);
  return spanish;
}

export const business: typeof en.business = {
  ...en.business,
  locationNote: "Muy bien ubicados en el norte de Houston, muy cerca de la I-45.",
  languages: "Inglés y español",
};

/**
 * The same times as the English, written the Spanish way: "8:30 a.m. – 2:00 p.m.". The space before
 * "a.m." / "p.m." does not break, so a time never ends a line without them.
 */
const time = (t: string) => (t === "Closed" ? "Cerrado" : t.replace(/ AM\b/g, "\u00a0a.m.").replace(/ PM\b/g, "\u00a0p.m."));
const hourNotes: Record<string, string> = {
  "Surgeries only": "Solo cirugías",
  "General dentistry": "Odontología general",
  "2nd & 4th Saturdays": "2.º y 4.º sábado del mes",
  "": "",
};
export const hours: typeof en.hours = translate(en.hours, (h) => h.day, {
  Monday: { day: "Lunes" },
  Tuesday: { day: "Martes" },
  Wednesday: { day: "Miércoles" },
  Thursday: { day: "Jueves" },
  Friday: { day: "Viernes" },
  Saturday: { day: "Sábado" },
  Sunday: { day: "Domingo" },
}).map((h, i) => {
  const note = hourNotes[en.hours[i].note];
  if (note === undefined) throw new Error(`content.es.ts: no Spanish for the hours note "${en.hours[i].note}"`);
  return { ...h, time: time(h.time), note };
});

export const intros: typeof en.intros = {
  results: "Vea algunos resultados de tratamientos de Idea Dental.",
  technology:
    "Tecnología moderna diseñada para que el diagnóstico, la planificación del tratamiento y la atención sean más precisos y cómodos.",
  doctors: "Atención de un equipo bilingüe y dedicado en Idea Dental.",
};

export const whyUs: typeof en.whyUs = {
  eyebrow: "Por qué los pacientes eligen Idea Dental",
  heading: "Razones reales, no eslóganes.",
  reasons: inOrder(
    en.whyUs.reasons,
    [
      {
        title: "Cerca de la mitad del costo",
        body: "Somos conocidos por nuestros precios accesibles en los tratamientos que más necesitan las familias de Houston.",
      },
      {
        title: "Equipo bilingüe",
        // "Se habla español." is left out: on this page it would only repeat itself.
        body: "Hable de su atención con toda confianza, en inglés o en español.",
      },
      {
        title: "Escáner 3D moderno",
        body: "Sin moldes pegajosos: solo un modelo digital preciso que el dentista usa para planear su tratamiento.",
      },
      {
        title: "Planes de pago disponibles",
        body: "El tratamiento del mismo día se paga completo; la atención repartida en varias visitas se puede arreglar con un plan de pagos.",
      },
      {
        title: "Atención para toda la familia",
        body: "Atendemos a niños, adolescentes y adultos en un mismo lugar.",
      },
    ],
    "whyUs.reasons",
  ),
};

export const reviewSummary: typeof en.reviewSummary = { rating: en.reviewSummary.rating, count: "119 reseñas en Google" };

export const pricingNotes: typeof en.pricingNotes = inOrder(
  en.pricingNotes,
  [
    {
      title: "¿Necesita flexibilidad?",
      body: "Planes de pago para la atención repartida en varias visitas. Reparta el costo de su atención en lugar de pagarlo todo de una vez.",
    },
    {
      title: "Sin suposiciones",
      body: "El precio final se confirma después de que el dentista evalúe sus dientes.",
    },
  ],
  "pricingNotes",
);

export const pricingDisclaimer: string =
  "Los precios varían según el caso. Comuníquese con el consultorio para conocer las tarifas actuales y verificar los beneficios de su seguro.";

// The links stay the English paths; the components send them to the Spanish pages.
export const nav: typeof en.nav = translate(en.nav, (n) => n.href, {
  "/#services": { label: "Servicios" },
  "/#about": { label: "Nosotros" },
  "/#doctors": { label: "Doctores" },
  "/before-after": { label: "Antes y después" },
  "/#pricing": { label: "Precios" },
  "/faq": { label: "Preguntas" },
  "/#contact": { label: "Contacto" },
});

export const hero: typeof en.hero = {
  headline: ["Atención dental de calidad en Houston,", "por cerca de la mitad del costo."],
  body: "Desde limpiezas hasta implantes y frenos, Idea Dental ofrece a las familias de Houston atención honesta y económica, en inglés y en español.",
};

export const about: typeof en.about = {
  eyebrow: en.about.eyebrow,
  intro: "Atención pensada en usted.",
  philosophy:
    "En Idea Dental hacemos que la atención dental sea cómoda, accesible y personal. Desde revisiones de rutina hasta tratamientos estéticos y restaurativos, nuestro equipo le ayuda a entender sus opciones y a sentir confianza en su sonrisa.",
  underOneRoof:
    "Un solo consultorio para toda su familia: odontología general, preventiva y restaurativa, frenos e implantes. Ofrecemos una gama completa de servicios dentales, para atender todas las necesidades de su familia en un mismo lugar.",
};

export const services: ServiceCategory[] = translate(en.services, (s) => s.key, {
  restorative: {
    label: "Implantes dentales",
    description: "Reemplazos permanentes y de aspecto natural para los dientes perdidos.",
    treatments: ["Implantes dentales", "Coronas sobre implantes", "Injertos óseos", "Dentaduras y parciales"],
    alt: "Modelo de un implante dental",
    cta: { label: "Más información" },
  },
  braces: {
    label: "Frenos",
    description: "Frenos metálicos para niños, jóvenes y adultos.",
    treatments: ["Frenos para niños", "Frenos para adolescentes", "Frenos para adultos", "Tratamiento temprano", "Retención", "Escáner 3D"],
    alt: "Paciente joven sonriendo con frenos metálicos",
    cta: { label: "Más información" },
  },
  cosmetic: {
    label: "Carillas",
    description: "Carillas de porcelana o de resina para una sonrisa más luminosa y pareja.",
    treatments: ["Carillas de porcelana", "Carillas de resina"],
    alt: "Muestras de color de carillas junto a la sonrisa de un paciente",
    cta: { label: "Más información" },
  },
  faq: {
    label: "¿Tiene alguna pregunta?",
    description: "Respuestas sobre tratamientos, seguros, pagos y más.",
    alt: "Un diente junto a un globo de diálogo",
    cta: { label: "Ver preguntas" },
  },
});

export const results: Result[] = translate(en.results, (r) => r.key, {
  // "a los 9 meses", not "9 meses después": the viewer labels the picture "Después · a los 9 meses".
  "traditional-braces-1": { treatment: "Frenos tradicionales", timing: "a los 9 meses", category: "Frenos" },
  "traditional-braces-2": { treatment: "Frenos tradicionales", timing: "a la semana", category: "Frenos" },
  "teeth-cleaning": { treatment: "Limpieza dental", category: "Odontología general" },
  "composite-veneers": { treatment: "Carillas de resina", category: "Odontología estética" },
  "cosmetic-bonding": { treatment: "Bonding estético", category: "Odontología estética" },
  dentures: { treatment: "Dentaduras", category: "Odontología estética" },
  "traditional-braces-3": { treatment: "Frenos tradicionales", timing: "a los 4 meses", category: "Frenos" },
  fillings: { treatment: "Empastes", category: "Odontología general" },
  implants: { treatment: "Implantes", category: "Odontología restaurativa" },
});

export const doctors: typeof en.doctors = translate(en.doctors, (d) => d.key, {
  vu: {
    // In Spanish a woman doctor is "Dra.", also in the name set behind her portrait.
    name: "Dra. Stephanie Vu",
    behind: { words: ["Dra.", "Vu"] },
    bio: [
      "La Dra. Vu es una dentista dedicada que brinda una atención excepcional a los pacientes de Idea Dental en Houston. Ofrece odontología general y restaurativa, frenos e implantes a pacientes de todas las edades, en inglés y en español.",
      "La Dra. Vu obtuvo su licenciatura en Biología en la Universidad de Texas en Austin. Descubrió su pasión por la odontología durante sus estudios universitarios, como voluntaria en la San Jose Clinic de Houston, y decidió estudiar para dentista.",
      "La Dra. Vu obtuvo su título de Doctora en Cirugía Dental (DDS) en la Facultad de Odontología de la Universidad de Texas en Houston. Se graduó con honores y ganó el prestigioso premio Student Achievement Award of Endodontics.",
    ],
  },
  rathi: {
    credentials: "Implantes y rehabilitación bucal completa",
    bio: [
      "Idea Dental se enorgullece de contar con el Dr. Nukul Rathi como dentista visitante. El Dr. Rathi se especializa en implantes y en rehabilitación bucal completa.",
      "Completó su Maestría en Ciencias y el Programa de Residencia Clínica en Prostodoncia Avanzada en The Ohio State University, en una clínica que ha colocado más de 25,000 implantes.",
      "La American Dental Association eligió al Dr. Rathi como ‘New and Emerging Speaker’ (nuevo conferencista) en Washington D. C. en 2015, y da conferencias en otros países sobre odontología de implantes y sobre CAD-CAM en odontología.",
    ],
  },
});

export const technology: TechItem[] = translate(en.technology, (t) => t.title, {
  "3D Scanner": {
    title: "Escáner 3D",
    description: "Tecnología de escaneo digital que crea imágenes 3D detalladas de los dientes para planear el tratamiento de forma moderna.",
    video: { title: "Demostración del escáner intraoral 3D" },
  },
  "Piezotome Cube": {
    description: "Tecnología ultrasónica avanzada que se usa en ciertos procedimientos de extracción dental.",
    video: { title: "Piezotome CUBE frente a fresa rotatoria" },
  },
});

export const features: typeof en.features = inOrder(
  en.features,
  [
    "Escaneo digital en 3D",
    "Tecnología Piezotome",
    "Hablamos español",
    "Pantalla de 75″ en cada sala",
    "Aceptamos muchos planes de seguro",
    "Planes de pago flexibles",
    "Atención para toda la familia",
  ],
  "features",
);

// The prices are the English ones; only "From" is written in Spanish.
export const pricing: PriceRow[] = translate(en.pricing, (p) => p.item, {
  "Adult cleaning": { item: "Limpieza para adultos" },
  "Full-mouth debridement": { item: "Desbridamiento bucal completo" },
  "Deep cleaning": { item: "Limpieza profunda" },
  "Perio maintenance": { item: "Mantenimiento periodontal" },
  Filling: { item: "Empaste" },
  "Simple extraction": { item: "Extracción simple" },
  "Surgical extraction": { item: "Extracción quirúrgica" },
  "Bone graft & membrane": { item: "Injerto óseo y membrana" },
  "Root canal": { item: "Tratamiento de conducto" },
  Crown: { item: "Corona" },
  "Denture or partial (per arch)": { item: "Dentadura o parcial (por arcada)" },
  "Dental implant": { item: "Implante dental" },
  "Implant crown & abutment": { item: "Corona y pilar de implante" },
  Braces: { item: "Frenos" },
  "Composite veneers": { item: "Carillas de resina", note: "Contáctenos para más información." },
}).map((row, i) => ({ ...row, key: en.pricing[i].item, price: row.price.replace(/^From /, "Desde ") }));

export const insurance: string =
  "Idea Dental es conocido por mantener sus tratamientos a precios accesibles. El precio final se confirma después de que el dentista evalúe sus dientes. El tratamiento que se termina en una sola visita se paga completo ese mismo día; la atención repartida en varias visitas se puede arreglar con un plan de pagos.";

// Real reviews, written in English by the patients. Shown translated, and the page says so.
export const testimonials: typeof en.testimonials = translate(en.testimonials, (t) => t.name, {
  "Dawn W.": {
    headline: "¡Servicio al cliente excepcional!",
    body: "Me surgió un problema entre una cita y otra, me dijeron que fuera y me lo resolvieron.",
  },
  "Tommy H.": {
    headline: "¡¡¡Recomiendo este consultorio dental!!!",
    body: "Aquí me pusieron los frenos y el implante. Los doctores y el personal fueron muy amables, y el precio fue la mitad de lo que me cotizaron otros dentistas.",
  },
  "Thuy B.": {
    headline: "¡¡¡¡Excelente experiencia!!!!",
    body: "El personal es sumamente amable y profesional. Recomiendo mucho este consultorio dental.",
  },
  "Jahoward H.": {
    headline: "Lo mejor de lo mejor.",
    body: "El personal fue cálido y atento, las instalaciones perfectas y las comodidades muy agradables.",
  },
});

// Matched to the English by question, so the order (and the six the homepage shows) is the same.
export const faqs: typeof en.faqs = translate(en.faqs, (f) => f.q, {
  "What are your office hours?": {
    q: "¿Cuál es el horario del consultorio?",
    a: "Idea Dental atiende a pacientes los martes y miércoles de 10:00 a.m. a 6:00 p.m., y el 2.º y 4.º sábado del mes de 10:00 a.m. a 4:00 p.m. Los lunes y jueves de 8:30 a.m. a 2:00 p.m. son solo para cirugías. El consultorio cierra los viernes y los domingos. Por favor, llame para confirmar disponibilidad.",
  },
  "Do you take walk-ins?": {
    q: "¿Atienden sin cita?",
    a: "Sí, Idea Dental recibe pacientes sin cita los martes y miércoles de 10:00 a.m. a 6:00 p.m. Aun así, le recomendamos llamar antes para que el equipo le informe sobre los tiempos de espera y esté listo para su visita.",
  },
  "How do I book an appointment?": {
    q: "¿Cómo hago una cita?",
    a: "Envíe un mensaje de texto al consultorio al (832) 664-8640. El mensaje de texto es la forma más rápida y confiable de comunicarse con nosotros, y un miembro del equipo le responderá para programar su visita. También puede llamar. Por favor, no incluya datos personales de salud en su mensaje.",
  },
  "How much does a cleaning cost?": {
    q: "¿Cuánto cuesta una limpieza?",
    a: "Una limpieza para adultos cuesta $75. Un desbridamiento bucal completo cuesta $200, una limpieza profunda $500, y el mantenimiento periodontal después de una limpieza profunda $200. El dentista confirma cuál necesita después de evaluar sus dientes.",
  },
  "Do you offer payment plans?": {
    q: "¿Ofrecen planes de pago?",
    a: "Sí, para tratamientos que se reparten en más de una visita. El tratamiento que se completa en una sola visita se paga completo ese día, y la atención planeada en varias visitas muchas veces se puede arreglar con un plan de pagos, según el trabajo que se necesite. El equipo revisa las opciones con usted cuando visita o llama al consultorio.",
  },
  "Do you accept my insurance?": {
    q: "¿Aceptan mi seguro?",
    a: "Idea Dental trabaja con muchos planes de seguro dental. Como la cobertura y lo que usted paga de su bolsillo varían según el plan y el tratamiento, nuestro equipo verifica sus beneficios antes del tratamiento para que sepa qué esperar. Llame al consultorio o pregunte en su visita y le ayudaremos a revisar su cobertura.",
  },
  "What kind of braces do you offer?": {
    q: "¿Qué tipo de frenos ofrecen?",
    a: "Colocamos frenos metálicos tradicionales para niños, adolescentes y adultos. Los frenos cuestan de $2,500 a $5,500+, según cuánta corrección necesiten sus dientes. No ofrecemos Invisalign ni alineadores transparentes.",
  },
  "How much does a dental implant cost?": {
    q: "¿Cuánto cuesta un implante dental?",
    a: "Un implante dental cuesta $3,500, y la corona y el pilar del implante $1,800. Si se necesitan un injerto óseo y una membrana, cuestan $600. El dentista confirma su total después de evaluar sus dientes.",
  },
  "How much do composite veneers cost?": {
    q: "¿Cuánto cuestan las carillas de resina?",
    a: "Las carillas de resina cuestan $6,000. Comuníquese con el consultorio para más información; el dentista confirmará si las carillas son la opción adecuada después de evaluar sus dientes.",
  },
  "What general dental treatments do you provide?": {
    q: "¿Qué tratamientos dentales generales ofrecen?",
    a: "Limpiezas, limpiezas profundas y mantenimiento periodontal, empastes, extracciones simples y quirúrgicas, tratamientos de conducto, coronas y dentaduras completas o parciales, además de implantes dentales, carillas y frenos metálicos.",
  },
  "Do you offer teeth whitening?": {
    q: "¿Ofrecen blanqueamiento dental?",
    a: "No, no ofrecemos blanqueamiento dental. Para dientes despostillados, disparejos o manchados, las carillas de porcelana o de resina pueden ser una opción. El dentista puede explicarle sus opciones.",
  },
  "What should I expect at my first visit?": {
    q: "¿Qué puedo esperar en mi primera visita?",
    a: "En su primera visita, el dentista revisa su historial de salud, examina sus dientes y encías, toma las imágenes necesarias y habla con usted sobre lo que busca. Recibirá un plan de tratamiento recomendado con las opciones disponibles para usted. Es un buen momento para preguntar sobre citas, seguros y opciones de pago.",
  },
  "¿Hablan español?": {
    q: "¿Hablan español?",
    a: "Sí. Idea Dental es un consultorio dental bilingüe y nuestro equipo habla inglés y español, así que los pacientes de habla hispana pueden hablar de sus síntomas, opciones de tratamiento y costos con toda confianza en su propio idioma. Sí, hablamos español.",
  },
  "What is Idea Dental?": {
    q: "¿Qué es Idea Dental?",
    a: "Idea Dental es un consultorio dental familiar y estético en Houston, Texas, en 216 W Little York Road, Suite B. Ofrecemos odontología general, preventiva, restaurativa y estética, además de frenos e implantes, para niños, adolescentes y adultos. Nuestro equipo es bilingüe y atiende a los pacientes en inglés y en español.",
  },
  "Where is Idea Dental located?": {
    q: "¿Dónde se encuentra Idea Dental?",
    a: "Idea Dental se encuentra en 216 W Little York Road, Suite B, Houston, TX 77076, muy cerca de la I-45 en el norte de Houston. Puede comunicarse con el consultorio por teléfono al (832) 664-8640.",
  },
  "Are you accepting new patients?": {
    q: "¿Están aceptando pacientes nuevos?",
    a: "Sí, Idea Dental da la bienvenida a pacientes nuevos de todas las edades, incluidas las familias que quieren que niños y adultos se atiendan en el mismo consultorio. Envíe un mensaje de texto o llame al consultorio para programar su primera visita.",
  },
  "Do you treat children and families?": {
    q: "¿Atienden a niños y familias?",
    a: "Sí. Idea Dental ofrece odontología familiar, así que niños, adolescentes y adultos pueden atenderse en un mismo lugar. Esto incluye atención preventiva, frenos y tratamiento general para toda la familia.",
  },
  "How does a dental implant work?": {
    q: "¿Cómo funciona un implante dental?",
    a: "Un implante dental es un pequeño poste de titanio que se coloca en el hueso maxilar para reemplazar la raíz de un diente perdido. En unos tres a seis meses se une con el hueso, un proceso llamado oseointegración, y crea una base estable. Después se coloca encima una corona hecha a la medida, y así tiene un diente de reemplazo que se ve y funciona como uno natural.",
  },
  "Can implants replace several teeth or a full arch?": {
    q: "¿Los implantes pueden reemplazar varios dientes o una arcada completa?",
    a: "Sí. Un solo implante con una corona puede reemplazar un diente, mientras que los puentes o las dentaduras sobre implantes pueden reemplazar varios dientes o una arcada completa. La opción adecuada depende de cuántos dientes faltan y del estado de su hueso maxilar, que el dentista evalúa en su consulta.",
  },
  "Am I a candidate for dental implants?": {
    q: "¿Puedo recibir implantes dentales?",
    a: "La mayoría de los adultos sanos a quienes les faltan uno o más dientes son candidatos. Los buenos candidatos tienen suficiente hueso maxilar para sostener el implante y encías sanas. Factores como fumar, la diabetes no controlada o la enfermedad de las encías pueden afectar la cicatrización, así que el dentista revisa su historial de salud y toma imágenes antes de recomendar implantes.",
  },
  "Is dental implant surgery painful?": {
    q: "¿Duele la cirugía de implantes dentales?",
    a: "El procedimiento se hace con anestesia local, así que no debería sentir dolor durante la colocación. Después, la mayoría de los pacientes tiene un poco de hinchazón o molestia por unos días, que por lo general se controla con analgésicos de venta libre y se quita pronto.",
  },
  "What is a 3D digital scanner?": {
    q: "¿Qué es un escáner digital 3D?",
    a: "Idea Dental usa un escáner digital 3D para crear imágenes precisas de sus dientes, sin los moldes de pasta, sucios e incómodos, de antes. Hace que las citas sean más cómodas y le da al dentista un modelo digital detallado para planear su tratamiento.",
  },
  "At what age should my child’s bite be checked?": {
    q: "¿A qué edad se debe revisar la mordida de mi hijo?",
    a: "Se recomienda ampliamente que la mordida de un niño se evalúe alrededor de los siete años. Muchas veces no se necesita tratamiento tan temprano, pero una revisión permite al dentista vigilar cómo se desarrollan los dientes y la mandíbula, y detectar problemas cuando son más fáciles de corregir.",
  },
  "What are porcelain veneers?": {
    q: "¿Qué son las carillas de porcelana?",
    a: "Las carillas de porcelana son láminas delgadas hechas a la medida que se adhieren al frente de los dientes para mejorar su color, forma, tamaño o largo. Son una opción estética para dientes manchados, despostillados o disparejos, y dan un resultado natural y duradero.",
  },
  "What is a root canal and does it hurt?": {
    q: "¿Qué es un tratamiento de conducto y duele?",
    a: "Un tratamiento de conducto trata un diente infectado o muy dañado: se quita el tejido interno inflamado, se limpia el espacio y se sella, lo que alivia el dolor y salva el diente. Los tratamientos de conducto modernos se hacen con anestesia y, para la mayoría de los pacientes, se sienten parecido a un empaste, no como la fama de dolorosos que tenían antes.",
  },
  "Do I really need to replace a missing tooth?": {
    q: "¿De verdad necesito reemplazar un diente que me falta?",
    a: "Sí, por lo general se recomienda reemplazar un diente perdido. Cuando falta un diente, los dientes de al lado se pueden mover, el hueso maxilar se puede reducir con el tiempo, y la masticación y el habla se pueden ver afectadas. Opciones como los implantes, los puentes y las dentaduras devuelven la función y ayudan a proteger sus demás dientes.",
  },
  "What are dentures and are there different kinds?": {
    q: "¿Qué son las dentaduras y hay diferentes tipos?",
    a: "Las dentaduras son reemplazos removibles para los dientes perdidos. Las dentaduras completas reemplazan todos los dientes de una arcada, mientras que las parciales llenan los espacios cuando todavía quedan algunos dientes naturales. Idea Dental ajusta las dentaduras para que funcionen bien y sean cómodas, y le orienta sobre su cuidado en casa y las limpiezas de seguimiento.",
  },
  "How often should I have a dental check-up and cleaning?": {
    q: "¿Cada cuánto debo hacerme una revisión y limpieza dental?",
    a: "Para la mayoría de las personas se recomienda una revisión y una limpieza profesional cada seis meses. Las visitas regulares permiten al dentista detectar a tiempo problemas pequeños, antes de que necesiten un tratamiento más complicado. A algunos pacientes con enfermedad de las encías u otras condiciones se les puede recomendar venir más seguido.",
  },
  "How much will my treatment cost?": {
    q: "¿Cuánto costará mi tratamiento?",
    a: "El costo depende de lo que se encuentre en el examen, del tratamiento específico que necesite, de los beneficios de su seguro y del plan de tratamiento acordado, así que el precio final se confirma después de que el dentista evalúe sus dientes. Idea Dental es conocido por sus precios accesibles y ofrece planes de pago para la atención repartida en varias visitas. Comuníquese con el consultorio para conocer las tarifas actuales de su tratamiento.",
  },
  "Can I request an appointment online?": {
    q: "¿Puedo pedir una cita en línea?",
    a: "No hay formulario en línea. Envíe un mensaje de texto o llame al (832) 664-8640 y un miembro del equipo confirmará su cita. El mensaje de texto es la forma más rápida de comunicarse con nosotros, y llamar funciona igual de bien en horario de oficina.",
  },
});

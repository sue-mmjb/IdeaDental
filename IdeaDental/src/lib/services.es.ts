// Spanish for the service pages in services.ts, shown at /es/services/<slug>. The same rules as
// content.es.ts: a faithful translation of the approved English, never new claims.
//
// Only the words are here. Each page's photo, gallery cases, prices and FAQ questions come from the
// English page (the prices and questions by their English names), so they stay the same in both
// languages. A page with no Spanish stops the build. Awaiting Dr. Vu's team: docs/spanish-review.md.

import { servicePages as english, type ServicePage, type ServiceSection } from "./services";

type Words = {
  name: string;
  h1: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  sections: ServiceSection[];
  costIntro: string;
  faqTitle: string;
  /** The labels of the page's "Related" links, in the English order. */
  related: string[];
};

const words: Record<string, Words> = {
  "dental-implants": {
    name: "Implantes dentales",
    h1: "Implantes dentales en Houston",
    lead:
      "Una forma permanente y de aspecto natural de reemplazar los dientes perdidos y recuperar su forma de comer, hablar y sonreír. Equipo bilingüe y planes de pago para la atención repartida en varias visitas.",
    metaTitle: "Implantes dentales en Houston, TX | Idea Dental",
    metaDescription:
      "Reemplazo de dientes permanente y de aspecto natural con implantes dentales en Idea Dental, Houston. Implante dental: $3,500. Planes de pago para atención en varias visitas. Llame al (832) 664-8640.",
    sections: [
      {
        heading: "Qué son los implantes dentales",
        paragraphs: [
          "Cuando le faltan dientes, una alternativa a las dentaduras son los implantes dentales. Mientras que las dentaduras son removibles, los implantes dentales le dan dientes nuevos permanentes que recuperan la función y la apariencia de su boca: una solución duradera cuando se han perdido algunos o todos los dientes.",
          "Un implante es un pequeño poste de titanio que se coloca en el hueso maxilar para reemplazar la raíz de un diente perdido. En unos tres a seis meses se une con el hueso, un proceso llamado oseointegración, y crea una base estable. Después se coloca encima una corona hecha a la medida, para que el diente terminado se vea y funcione como uno natural.",
        ],
      },
      {
        heading: "Para quién son los implantes dentales",
        paragraphs: ["La mayoría de los adultos sanos a quienes les faltan uno o más dientes son candidatos. Los mejores candidatos tienen:"],
        bullets: [
          "Suficiente hueso maxilar para sostener el implante (si no, a veces puede ayudar un injerto óseo)",
          "Encías sanas",
          "Buena salud en general y buena higiene bucal",
        ],
      },
      {
        heading: "Sus opciones",
        paragraphs: ["Los implantes pueden reemplazar un solo diente o muchos:"],
        bullets: [
          "Un diente: un implante con una corona hecha a la medida.",
          "Varios dientes: un puente sobre implantes.",
          "Arcada completa: una dentadura sobre implantes, para ciertos pacientes.",
        ],
      },
      {
        heading: "Qué esperar",
        // Each step is "Title. Detail.": the page sets what comes before the first ". " in bold.
        steps: [
          "Consulta e imágenes. El dentista examina su boca, evalúa el hueso y habla con usted sobre sus opciones.",
          "Colocación del implante. El poste de titanio se coloca con anestesia local.",
          "Cicatrización. El implante se une con el hueso en unos tres a seis meses; mientras tanto, a veces se puede poner un diente temporal.",
          "Colocación de la corona. Cuando el implante ya cicatrizó y está firme, se coloca su corona hecha a la medida.",
        ],
      },
    ],
    costIntro:
      "El costo del tratamiento con implantes depende de cuántos dientes se reemplacen, de si se necesita un injerto óseo y de su plan de tratamiento, así que el precio final se confirma después de que el dentista evalúe sus dientes.",
    faqTitle: "Preguntas comunes sobre los implantes dentales",
    related: ["Frenos", "Carillas", "Nuestros precios", "Todas las preguntas"],
  },

  braces: {
    name: "Frenos",
    h1: "Frenos en Houston, para niños, adolescentes y adultos",
    lead:
      "Enderece su sonrisa con frenos metálicos tradicionales, colocados por un equipo que atiende a toda la familia. Planes de pago para la atención repartida en varias visitas.",
    metaTitle: "Frenos en Houston, TX | Idea Dental",
    metaDescription:
      "Frenos metálicos tradicionales para niños, adolescentes y adultos en Idea Dental, Houston. Frenos de $2,500 a $5,500+. Planes de pago para atención en varias visitas. Llame al (832) 664-8640.",
    sections: [
      {
        heading: "Qué hacen los frenos",
        paragraphs: [
          "Aunque hay muchos tipos de frenos, los tradicionales siguen siendo la opción más popular. La tecnología ha avanzado mucho desde que se empezaron a usar, así que cada vez son más cómodos y eficaces. Los frenos tradicionales usan brackets de acero inoxidable y arcos de alambre para mover sus dientes a la posición correcta, y a muchos adolescentes les gusta decorarlos con ligas de diferentes colores en cada ajuste.",
        ],
      },
      {
        heading: "Frenos metálicos tradicionales",
        paragraphs: [
          "La opción más confiable, sobre todo para los casos complejos. Resistentes, eficaces y personalizables con ligas de colores.",
          "Solo colocamos frenos metálicos tradicionales. No ofrecemos Invisalign ni alineadores transparentes.",
        ],
      },
      {
        heading: "Frenos para todas las edades",
        paragraphs: [
          "Los frenos ya no son solo para niños. Idea Dental atiende a niños, adolescentes y adultos, y ofrece tratamiento temprano cuando se necesita. Se recomienda ampliamente que la mordida de un niño se evalúe alrededor de los siete años: entre más pronto se detecta un problema, por lo general más fácil es tratarlo.",
        ],
      },
      {
        heading: "Qué esperar",
        steps: [
          "Consulta y escaneo. El dentista examina sus dientes y se toman fotos de ortodoncia.",
          "Colocación. Los brackets y los arcos de alambre se colocan en una sola visita.",
          "Ajustes. En visitas regulares se aprietan los alambres y sus dientes se mueven poco a poco.",
          "Retención. Cuando le quitan los frenos, un retenedor mantiene su nueva sonrisa en su lugar.",
        ],
      },
    ],
    costIntro:
      "Los frenos cuestan de $2,500 a $5,500+, según cuánta corrección necesiten sus dientes, lo cual el dentista confirma en su consulta.",
    faqTitle: "Preguntas comunes sobre los frenos",
    related: ["Implantes dentales", "Carillas", "Nuestros precios", "Todas las preguntas"],
  },

  veneers: {
    name: "Carillas",
    h1: "Carillas en Houston",
    lead:
      "Carillas de porcelana o de resina hechas a la medida que mejoran la forma y la luminosidad de su sonrisa, con resultados naturales y duraderos. Equipo bilingüe y planes de pago para la atención repartida en varias visitas.",
    metaTitle: "Carillas de porcelana y de resina en Houston, TX | Idea Dental",
    metaDescription:
      "Transforme su sonrisa con carillas de porcelana o de resina hechas a la medida en Idea Dental, Houston. Carillas de resina: $6,000. Planes de pago para atención en varias visitas. Llame al (832) 664-8640.",
    sections: [
      {
        heading: "Qué son las carillas",
        paragraphs: [
          "Las carillas de porcelana son láminas muy delgadas, hechas a la medida y del color de los dientes, diseñadas para cubrir la cara de enfrente de los dientes y mejorar su apariencia. Estas láminas se adhieren al frente de los dientes y cambian su color, forma, tamaño o largo.",
          "Las carillas de resina hacen el mismo trabajo con resina del color de los dientes en lugar de porcelana. El dentista le explica cuál es la mejor opción para sus dientes y lo que usted busca.",
        ],
      },
      {
        heading: "Para quién son las carillas",
        paragraphs: [
          "Las carillas son una buena opción si tiene dientes manchados, despostillados o dañados, dientes disparejos o con mala forma, o espacios entre los dientes que le gustaría cerrar por estética. Recomendamos las carillas a cualquier persona que simplemente no esté contenta con la forma o el aspecto de sus dientes naturales.",
        ],
      },
      {
        heading: "Qué esperar",
        steps: [
          "Consulta. El dentista examina sus dientes, habla con usted sobre lo que busca y confirma que las carillas son adecuadas para usted.",
          "Preparación. Los dientes se preparan ligeramente y se toma un molde o un escaneo digital.",
          "Fabricación a la medida. Sus carillas se hacen con el color, la forma y el tamaño que usted desea.",
          "Adhesión. Las carillas terminadas se adhieren al frente de sus dientes.",
        ],
      },
    ],
    costIntro:
      "Las carillas de resina cuestan $6,000. Contáctenos para más información. El precio de las carillas de porcelana depende de cuántos dientes se traten y se confirma después de que el dentista evalúe sus dientes.",
    faqTitle: "Preguntas comunes sobre las carillas",
    related: ["Implantes dentales", "Frenos", "Nuestros precios", "Todas las preguntas"],
  },
};

export const servicePages: Record<string, ServicePage> = Object.fromEntries(
  Object.entries(english).map(([slug, page]) => {
    const w = words[slug];
    if (!w) throw new Error(`services.es.ts: no Spanish for the "${slug}" page`);
    if (w.related.length !== page.related.length) throw new Error(`services.es.ts: "${slug}" needs ${page.related.length} related labels`);
    const { costIntro, related, ...text } = w;
    return [
      slug,
      { ...page, ...text, cost: { ...page.cost, intro: costIntro }, related: page.related.map((r, i) => ({ ...r, label: related[i] })) },
    ];
  }),
);

export const costLine =
  "Idea Dental es conocido por mantener sus tratamientos a precios accesibles. El tratamiento que se termina en una sola visita se paga completo ese día; la atención repartida en varias visitas se puede arreglar con un plan de pagos, y verificamos los beneficios de su seguro antes del tratamiento.";

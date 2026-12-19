import FaqPage, { faqMeta } from "@/components/pages/FaqPage";

export const metadata = faqMeta("es");

export default function SpanishFaq() {
  return <FaqPage lang="es" />;
}

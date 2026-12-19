import BeforeAfterPage, { beforeAfterMeta } from "@/components/pages/BeforeAfterPage";

export const metadata = beforeAfterMeta("es");

export default function SpanishBeforeAfter() {
  return <BeforeAfterPage lang="es" />;
}

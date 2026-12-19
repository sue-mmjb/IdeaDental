import ServicePage, { serviceMeta, serviceParams } from "@/components/pages/ServicePage";

export const dynamicParams = false;

export const generateStaticParams = serviceParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return serviceMeta("es", (await params).slug);
}

export default async function SpanishService({ params }: Props) {
  return <ServicePage lang="es" slug={(await params).slug} />;
}

import ServicePage, { serviceMeta, serviceParams } from "@/components/pages/ServicePage";

export const dynamicParams = false;

export const generateStaticParams = serviceParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return serviceMeta("en", (await params).slug);
}

export default async function EnglishService({ params }: Props) {
  return <ServicePage lang="en" slug={(await params).slug} />;
}

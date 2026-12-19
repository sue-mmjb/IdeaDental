import FaqPage, { faqMeta } from "@/components/pages/FaqPage";

export const metadata = faqMeta("en");

export default function EnglishFaq() {
  return <FaqPage lang="en" />;
}

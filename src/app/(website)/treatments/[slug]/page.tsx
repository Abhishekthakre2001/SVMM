import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentDetailPage } from "@/components/website/common/content-detail-page";
import { getPublishedContent } from "@/services/public-content";

type TreatmentPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: TreatmentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const treatment = getPublishedContent("treatments", slug);

  return treatment
    ? { title: treatment.title, description: treatment.summary }
    : { title: "Treatment" };
}

export default async function TreatmentDetailPage({
  params,
}: TreatmentPageProps) {
  const { slug } = await params;
  const treatment = getPublishedContent("treatments", slug);

  if (!treatment) {
    notFound();
  }

  return (
    <ContentDetailPage
      record={treatment}
      sectionTitle="Treatments"
      sectionHref="/treatments"
    />
  );
}

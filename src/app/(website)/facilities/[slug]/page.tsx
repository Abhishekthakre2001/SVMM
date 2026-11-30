import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentDetailPage } from "@/components/website/common/content-detail-page";
import { getPublishedContent } from "@/services/public-content";

type FacilityPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: FacilityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const facility = getPublishedContent("facilities", slug);

  return facility
    ? { title: facility.title, description: facility.summary }
    : { title: "Facility" };
}

export default async function FacilityDetailPage({
  params,
}: FacilityPageProps) {
  const { slug } = await params;
  const facility = getPublishedContent("facilities", slug);

  if (!facility) {
    notFound();
  }

  return (
    <ContentDetailPage
      record={facility}
      sectionTitle="Facilities"
      sectionHref="/facilities"
    />
  );
}

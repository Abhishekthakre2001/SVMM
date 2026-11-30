import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentDetailPage } from "@/components/website/common/content-detail-page";
import { getPublishedContent } from "@/services/public-content";

type DoctorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: DoctorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doctor = getPublishedContent("doctors", slug);

  return doctor
    ? { title: doctor.title, description: doctor.summary }
    : { title: "Doctor profile" };
}

export default async function DoctorDetailPage({
  params,
}: DoctorPageProps) {
  const { slug } = await params;
  const doctor = getPublishedContent("doctors", slug);

  if (!doctor) {
    notFound();
  }

  return (
    <ContentDetailPage
      record={doctor}
      sectionTitle="Doctors"
      sectionHref="/doctors"
    />
  );
}

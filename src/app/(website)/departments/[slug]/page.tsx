import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentDetailPage } from "@/components/website/common/content-detail-page";
import { getPublishedContent } from "@/services/public-content";

type DepartmentPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: DepartmentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const department = getPublishedContent("departments", slug);

  return department
    ? { title: department.title, description: department.summary }
    : { title: "Department" };
}

export default async function DepartmentDetailPage({
  params,
}: DepartmentPageProps) {
  const { slug } = await params;
  const department = getPublishedContent("departments", slug);

  if (!department) {
    notFound();
  }

  return (
    <ContentDetailPage
      record={department}
      sectionTitle="Departments"
      sectionHref="/departments"
    />
  );
}

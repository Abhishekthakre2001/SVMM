import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InnerPage } from "@/components/website/sections/inner-page";
import { ABOUT_SECTIONS } from "@/constants/public-content";

type AboutPageProps = {
  params: Promise<{ section: string[] }>;
};

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { section } = await params;
  const content = ABOUT_SECTIONS[section.join("/")];

  return content
    ? { title: content.title, description: content.description }
    : { title: "About" };
}

export default async function AboutSectionPage({ params }: AboutPageProps) {
  const { section } = await params;
  const content = ABOUT_SECTIONS[section.join("/")];

  if (!content) {
    notFound();
  }

  return (
    <InnerPage
      eyebrow="About the institution"
      // title={content.title}
      title=""
      // description={content.description}
      description =""
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: content.title },
      ]}
    >
      <div className="rounded-2xl border border-dashed border-border bg-surface p-6 sm:p-8">
        <p className="max-w-3xl text-sm leading-7 text-muted">
          This page is ready for organization-approved information. Content is
          intentionally left unpublished until verified details are provided.
        </p>
      </div>
    </InnerPage>
  );
}

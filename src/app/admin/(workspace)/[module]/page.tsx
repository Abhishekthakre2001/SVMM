import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminEmptyState } from "@/components/admin/common/empty-state";
import { PageHeading } from "@/components/admin/common/page-heading";
import { ADMIN_MODULES } from "@/constants/admin-modules";

type AdminModulePageProps = {
  params: Promise<{ module: string }>;
};

function getModule(moduleSlug: string) {
  return Object.entries(ADMIN_MODULES).find(
    ([slug]) => slug === moduleSlug,
  )?.[1];
}

export async function generateMetadata({
  params,
}: AdminModulePageProps): Promise<Metadata> {
  const { module } = await params;
  const config = getModule(module);

  return config ? { title: config.title } : { title: "Admin module" };
}

export default async function AdminModulePage({
  params,
}: AdminModulePageProps) {
  const { module } = await params;
  const config = getModule(module);

  if (!config) {
    notFound();
  }

  return (
    <>
      <PageHeading
        eyebrow="Website content"
        title={config.title}
        description={config.description}
      />
      <AdminEmptyState
        title="Module setup is pending"
        description="This CMS module is scaffolded for the next implementation phase. No content is currently stored or changed here."
      />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminEmptyState } from "@/components/admin/common/empty-state";
import { PageHeading } from "@/components/admin/common/page-heading";
import { BulletinsManager } from "@/components/admin/updates/bulletins-manager";
import { NewsEventManager } from "@/components/admin/updates/news-event-manager";
import { FinancialReportsManager } from "@/components/admin/financial-reports/financial-reports-manager";
import { DonationsManager } from "@/components/admin/donations/donations-manager";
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

  if (module === "news" || module === "events") {
    const title = module === "news" ? "News" : "Events";
    return (
      <>
        <PageHeading
          eyebrow="Communications"
          title={title}
          description={config.description}
        />
        <NewsEventManager kind={module} />
      </>
    );
  }

  if (module === "bulletins") {
    return (
      <>
        <PageHeading
          eyebrow="Communications"
          title={config.title}
          description={config.description}
        />
        <BulletinsManager />
      </>
    );
  }

  if (module === "donations") {
    return (
      <>
        <PageHeading
          eyebrow="Fundraising"
          title={config.title}
          description={config.description}
        />
        <DonationsManager />
      </>
    );
  }

  if (module === "audit-reports" || module === "annual-reports") {
    return (
      <>
        <PageHeading
          eyebrow="Financials"
          title={config.title}
          description={config.description}
        />
        <FinancialReportsManager reportType={module === "audit-reports" ? "audit" : "annual"} />
      </>
    );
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

import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { DashboardOverview } from "@/components/admin/dashboard/dashboard-overview";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <>
      <PageHeading
        eyebrow="Content management"
        title="Dashboard"
        description={`Live record counts and quick access to content for ${siteConfig.name}.`}
      />
      <DashboardOverview />
    </>
  );
}

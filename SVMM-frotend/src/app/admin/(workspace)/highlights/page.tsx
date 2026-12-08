import type { Metadata } from "next";
import { HomeHighlightsManager } from "@/components/admin/highlights/home-highlights-manager";
import { PageHeading } from "@/components/admin/common/page-heading";

export const metadata: Metadata = {
  title: "Homepage highlights",
};

export default function HomeHighlightsAdminPage() {
  return (
    <>
      <PageHeading
        eyebrow="Website content"
        title="Homepage highlights"
        description="Manage carousel images, titles, and short descriptions shown on the homepage."
      />
      <HomeHighlightsManager />
    </>
  );
}

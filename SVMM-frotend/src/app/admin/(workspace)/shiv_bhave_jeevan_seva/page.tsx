import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { JivBhaveJeevanSevaManager } from "@/components/admin/inquiries/jeevan_seva_manager";

export const metadata: Metadata = {
  title: "Jiv Bhave Jeevan Seva",
};


export default function InquiriesPage() {
  return (
    <>
      <PageHeading
        eyebrow="Communications"
        title="Shiv Bhave Jeevan Seva"
        description="Review messages submitted through the website, add remarks, and mark resolved."
      />
      <JivBhaveJeevanSevaManager />
    </>
  );
}

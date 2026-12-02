import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { InquiriesManager } from "@/components/admin/inquiries/inquiries-manager";

export const metadata: Metadata = {
  title: "Contact inquiries",
};

export default function InquiriesPage() {
  return (
    <>
      <PageHeading
        eyebrow="Communications"
        title="Contact inquiries"
        description="Review messages submitted through the website, add remarks, and mark inquiries resolved."
      />
      <InquiriesManager />
    </>
  );
}

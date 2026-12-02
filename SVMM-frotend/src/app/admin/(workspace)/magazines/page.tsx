import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { MagazinesManager } from "@/components/admin/magazines/magazines-manager";

export const metadata: Metadata = {
  title: "Magazines",
};

export default function MagazinesPage() {
  return (
    <>
      <PageHeading
        eyebrow="Website content"
        title="Magazines"
        description="Upload, edit, and publish magazine editions in the public E-Magazine menu."
      />
      <MagazinesManager />
    </>
  );
}

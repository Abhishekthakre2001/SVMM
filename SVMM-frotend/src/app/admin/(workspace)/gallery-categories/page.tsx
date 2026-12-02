import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { GalleryCategoriesManager } from "@/components/admin/gallery/gallery-categories-manager";

export const metadata: Metadata = {
  title: "Gallery categories",
};

export default function GalleryCategoriesPage() {
  return (
    <>
      <PageHeading
        eyebrow="Communications"
        title="Gallery categories"
        description="Create and organize the categories used to filter public gallery photos."
      />
      <GalleryCategoriesManager />
    </>
  );
}

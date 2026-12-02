import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { GalleryImagesManager } from "@/components/admin/gallery/gallery-images-manager";

export const metadata: Metadata = {
  title: "Image gallery",
};

export default function ImageGalleryPage() {
  return (
    <>
      <PageHeading
        eyebrow="Communications"
        title="Image gallery"
        description="Upload, organize, and maintain photographs displayed in the public gallery."
      />
      <GalleryImagesManager />
    </>
  );
}

import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { GalleryVideosManager } from "@/components/admin/gallery/gallery-videos-manager";

export const metadata: Metadata = {
  title: "Video gallery",
};

export default function GalleryVideosPage() {
  return (
    <>
      <PageHeading
        eyebrow="Communications"
        title="Video gallery"
        description="Add, organize, and maintain YouTube videos displayed on the public website."
      />
      <GalleryVideosManager />
    </>
  );
}

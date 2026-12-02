import type { Metadata } from "next";
import { VideoGalleryBrowser } from "@/components/website/gallery/video-gallery-browser";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "Video Gallery | Swami Vivekanand Medical Mission Hospital",
  description:
    "Watch videos about hospital services, healthcare activities, and community initiatives.",
};

export default function VideoGallery() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Gallery", href: "/gallery" },
        { label: "Video Gallery" },
      ]}
      eyebrow="Our Videos"
      title="Video Gallery"
      description="Explore our hospital activities, healthcare services, and community initiatives through videos."
    >
      <section className="bg-white px-4 pb-10">
        <VideoGalleryBrowser />
      </section>
    </InnerPage>
  );
}

import { GalleryBrowser } from "@/components/website/gallery/gallery-browser";
import { InnerPage } from "@/components/website/sections/inner-page";

export default function PhotoGallery() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Gallery", href: "/gallery" },
        { label: "Photo Gallery" },
      ]}
      eyebrow="Our Memories"
      title="Photo Gallery"
      description="A glimpse of our hospital, healthcare activities, events, and community service initiatives."
    >
      <section className="bg-white px-4 pb-10">
        <GalleryBrowser />
      </section>
    </InnerPage>
  );
}

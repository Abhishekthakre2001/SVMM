import type { Metadata } from "next";
import { InnerPage } from "@/components/website/sections/inner-page";
import { NewsEventBrowser } from "@/components/website/news-events/news-event-browser";

export const metadata: Metadata = {
  title: "News",
  description: "Latest news and updates from Swami Vivekanand Medical Mission Hospital.",
};

export default function NewsPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "News & Events", href: "/news-events" },
        { label: "News" },
      ]}
    >
      <section>
        <div className="mb-10">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Latest updates
          </span>
          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            News
          </h1>
          <p className="mt-3 text-gray-600">
            The latest news, activities, and initiatives from our hospital.
          </p>
        </div>
        <NewsEventBrowser kind="news" />
      </section>
    </InnerPage>
  );
}

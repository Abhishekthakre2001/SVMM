import type { Metadata } from "next";
import { InnerPage } from "@/components/website/sections/inner-page";
import { NewsEventBrowser } from "@/components/website/news-events/news-event-browser";

export const metadata: Metadata = {
  title: "Events",
  description: "Events and activities organized by Swami Vivekanand Medical Mission Hospital.",
};

export default function EventsPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "News & Events", href: "/news-events" },
        { label: "Events" },
      ]}
    >
      <section>
        <div className="mb-10">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Our activities
          </span>
          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            Events & Activities
          </h1>
          <p className="mt-3 text-gray-600">
            Explore healthcare camps, workshops, and community activities organized by our hospital.
          </p>
        </div>
        <NewsEventBrowser kind="events" />
      </section>
    </InnerPage>
  );
}

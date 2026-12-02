import type { Metadata } from "next";
import { InnerPage } from "@/components/website/sections/inner-page";
import { BulletinsBrowser } from "@/components/website/news-events/bulletins-browser";

export const metadata: Metadata = {
  title: "Bulletins",
  description: "Read hospital bulletins and updates published by the institution.",
};

export default function BulletinPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "News & Events", href: "/news-events" },
        { label: "Bulletins" },
      ]}
    >
      <section>
        <div className="mb-10">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Publications
          </span>
          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            Our Bulletins
          </h1>
          <p className="mt-3 text-gray-600">
            Read our bulletins for hospital activities, healthcare initiatives, and updates.
          </p>
        </div>
        <BulletinsBrowser />
      </section>
    </InnerPage>
  );
}

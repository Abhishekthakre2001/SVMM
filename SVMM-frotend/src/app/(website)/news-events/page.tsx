
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Newspaper,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "News & Events",
  description:
    "Read news and find event information published by the institution.",
};

const sections = [
  {
    icon: Newspaper,
    title: "News",
    description:
      "Explore the latest news, hospital announcements, activities, and stories.",
    href: "/news-events/news",
  },
  {
    icon: CalendarDays,
    title: "Events",
    description:
      "Discover upcoming events, hospital programs, and recent activities.",
    href: "/news-events/events",
  },
  {
    icon: FileText,
    title: "Bulletins",
    description:
      "Read the latest hospital bulletins, publications, and important updates.",
    href: "/news-events/bulletin-news",
  },
];

export default function NewsEventsPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "News & Events" },
      ]}
    >
      <section>
        {/* Page Heading */}
        <div className="mb-10">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Stay informed
          </span>

          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            News & Events
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600">
            Explore the latest news, institutional announcements, events,
            and publications from Swami Vivekanand Medical Mission Hospital.
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ icon: Icon, title, description, href }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D9580A]/40 hover:shadow-lg"
            >
              {/* Icon */}
              <span className="grid size-14 place-items-center rounded-xl bg-[#FFF1E8] text-[#D9580A] transition-colors duration-300 group-hover:bg-[#D9580A] group-hover:text-white">
                <Icon size={24} strokeWidth={1.8} />
              </span>

              {/* Content */}
              <h2 className="mt-5 font-[Fraunces] text-xl font-bold text-[#101D5C]">
                {title}
              </h2>

              <p className="mt-3 min-h-[72px] text-sm leading-6 text-gray-600">
                {description}
              </p>

              {/* Link */}
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#D9580A]">
                Explore {title}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </InnerPage>
  );
}

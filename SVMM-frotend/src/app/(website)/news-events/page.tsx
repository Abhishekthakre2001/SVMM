import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Newspaper } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "News & events",
  description:
    "Read news and find event information published by the institution.",
};

export default function NewsEventsPage() {
  return (
    <InnerPage
      eyebrow="Updates"
      title="News & events"
      description="Browse institutional announcements, news, and events published by the organization."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "News & Events" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            icon: Newspaper,
            title: "News",
            description: "Published institutional announcements and stories.",
            href: "/news-events/news",
          },
          {
            icon: CalendarDays,
            title: "Events",
            description: "Upcoming events and recent activities.",
            href: "/news-events/events",
          },
          {
            icon: FileText,
            title: "Bulletins",
            description: "Read the latest hospital bulletins and publications.",
            href: "/news-events/bulletin-news",
          },
        ].map(({ icon: Icon, title, description, href }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/40 hover:bg-primary-light/30"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-primary-light text-primary">
              <Icon size={20} />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-secondary">
              Browse {title.toLowerCase()} <ArrowRight size={14} />
            </span>
          </Link>
        ))}
      </div>
    </InnerPage>
  );
}

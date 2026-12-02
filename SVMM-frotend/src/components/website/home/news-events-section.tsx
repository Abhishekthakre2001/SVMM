import Link from "next/link";
import Image from "next/image";
import { Fraunces } from "next/font/google";
import { ArrowRight, Newspaper } from "lucide-react";
import { newsEvents, type NewsEventItem } from "../../../constants/home-content";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const leaf = "rounded-tl-[2.25rem] rounded-br-[2.25rem] rounded-tr-xl rounded-bl-xl";

/* Shown only while running `next dev`, so you can preview the design. */
const devSamples: NewsEventItem[] = [
  { type: "Event", title: "Sample event title", date: "2026-12-05", excerpt: "This is sample text shown only in development.", href: "/news-events" },
  { type: "News", title: "Sample news headline", date: "2026-11-20", excerpt: "This is sample text shown only in development.", href: "/news-events" },
  { type: "News", title: "Another sample headline", date: "2026-11-02", excerpt: "This is sample text shown only in development.", href: "/news-events" },
];

function DateChip({ iso }: { iso: string }) {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.toLocaleDateString("en-IN", { day: "2-digit", timeZone: "UTC" });
  const month = d.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });
  return (
    <time
      dateTime={iso}
      className="grid size-16 shrink-0 place-items-center rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-center leading-none text-white shadow-md"
    >
      <span>
        <span className="block text-2xl font-semibold">{day}</span>
        <span className="mt-1 block text-xs font-medium">{month}</span>
      </span>
    </time>
  );
}

/* src/components/website/home/news-events-section.tsx */
export function NewsEventsSection() {
  const items =
    newsEvents.length > 0
      ? newsEvents
      : process.env.NODE_ENV === "development"
        ? devSamples
        : [];
  const latest = [...items]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid ">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] p-8 text-white sm:p-10 lg:self-start">
          <Newspaper aria-hidden="true" className="absolute -right-6 -top-6 -z-10 size-44 text-white/5" strokeWidth={1} />
          <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
            News and events.
          </h2>
          <p className="mt-4 text-sm leading-6 text-white/75">
            Announcements, camps and upcoming events from the institution, collected in one place.
          </p>
          <div className="grid grid-cols-8 gap-4">
            <Link
              href="/news-events/events"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F57C1F] px-5 text-sm font-semibold text-white transition hover:bg-[#FF8F3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              View Events <ArrowRight size={15} />
            </Link>

            <Link
              href="/news-events/news"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F57C1F] px-5 text-sm font-semibold text-white transition hover:bg-[#FF8F3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Latest News <ArrowRight size={15} />
            </Link>
          </div>

        </div>

        {/* {latest.length > 0 ? (
          <ul className="space-y-4">
            {latest.map((item) => (
              <li key={`${item.href}-${item.title}`}>
                <Link
                  href={item.href}
                  className={`group flex flex-col gap-4 border border-[#F57C1F]/20 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#F57C1F]/60 hover:shadow-[0_18px_40px_rgba(16,29,92,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] sm:p-6 ${leaf}`}
                >
                  {item.image && (
                    <span className="relative block aspect-[16/7] w-full overflow-hidden rounded-2xl bg-[#FFEEDD]">
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="(min-width:1024px) 55vw, 100vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </span>
                  )}
                  <span className="flex items-start gap-5">
                    <DateChip iso={item.date} />
                    <span className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-[#FFEEDD] px-3 py-1 text-xs font-semibold text-[#D9580A]">
                        {item.type}
                      </span>
                      <span className={`${display.className} mt-2 block text-xl font-semibold leading-snug tracking-tight text-[#101D5C]`}>
                        {item.title}
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-sm leading-6 text-[#4A5275]">
                        {item.excerpt}
                      </span>
                    </span>
                    <ArrowRight size={18} className="mt-1 shrink-0 text-[#D9580A] transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={`flex min-h-[220px] flex-col items-start justify-center border border-dashed border-[#F57C1F]/40 bg-[#FFEEDD]/60 p-8 ${leaf}`}>
            <p className={`${display.className} text-2xl font-semibold text-[#101D5C]`}>No updates published yet.</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#4A5275]">
              New announcements and events will appear here as soon as they are published.
            </p>
          </div>
        )} */}
      </div>
    </section>
  );
}
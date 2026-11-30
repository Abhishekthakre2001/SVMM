
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Image as ImageIcon,
  Video,
  PlayCircle,
  Images,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "Gallery | Swami Vivekanand Medical Mission Hospital",
  description:
    "Explore photographs and videos of hospital activities, healthcare camps, events and community initiatives.",
};

const gallerySections = [
  {
    title: "Photo Gallery",
    subtitle: "Moments That Make a Difference",
    description:
      "Explore photographs of our hospital facilities, medical camps, community outreach programs, events and healthcare activities.",
    href: "/gallery/photos",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200",
    icon: ImageIcon,
    count: "Photo Albums",
    label: "Explore Photos",
  },
  {
    title: "Video Gallery",
    subtitle: "Our Work in Motion",
    description:
      "Watch videos highlighting our medical services, hospital activities, awareness programs, events and community initiatives.",
    href: "/gallery/videos",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200",
    icon: Video,
    count: "Watch Videos",
    label: "Explore Videos",
  },
];

export default function GalleryPage() {
  return (
    <InnerPage
      eyebrow="Our Media"
      title="Gallery"
      description="A glimpse into our journey of compassionate healthcare, community service and meaningful initiatives."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Gallery" },
      ]}
    >
      <section className="pb-10">
        {/* Intro */}
        <div className="mx-auto mb-12 text-left">
          <span className="inline-flex items-left gap-2 rounded-full bg-[#D9580A]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#D9580A]">
            <Images size={15} />
            Capturing Our Journey
          </span>

          <h2 className="mt-5 font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            Every Picture Tells a Story
          </h2>

          <p className="mt-4 text-base leading-8 text-gray-600">
            From healthcare services and medical camps to community
            initiatives and special events, discover the moments that
            reflect our commitment to serving humanity.
          </p>
        </div>

        {/* Gallery Cards */}
        <div className="grid gap-8 md:grid-cols-2">
          {gallerySections.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                {/* Image */}
                <div className="relative h-64 overflow-hidden sm:h-80">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/90 via-[#101D5C]/20 to-transparent" />

                  {/* Icon */}
                  <div className="absolute left-6 top-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/95 text-[#D9580A] shadow-lg">
                    <Icon size={23} />
                  </div>

                  {/* Image Bottom Content */}
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="mb-2 inline-block rounded-full bg-[#D9580A] px-3 py-1 text-xs font-semibold text-white">
                      {item.count}
                    </span>

                    <h3 className="font-[Fraunces] text-2xl font-bold text-white sm:text-3xl">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-white/80">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Hover Arrow */}
                  <div className="absolute bottom-7 right-6 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-white text-[#101D5C] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowRight size={21} />
                  </div>
                </div>

                {/* Card Description */}
                <div className="p-6 sm:p-7">
                  <p className="text-sm leading-7 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A]">
                      {item.label}
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>

                    {item.title === "Video Gallery" && (
                      <PlayCircle
                        size={23}
                        className="text-[#101D5C]/40"
                      />
                    )}

                    {item.title === "Photo Gallery" && (
                      <Images
                        size={23}
                        className="text-[#101D5C]/40"
                      />
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Message */}
        <div className="mt-12 rounded-2xl bg-[#101D5C] px-6 py-8 text-center sm:px-10">
          <h3 className="font-[Fraunces] text-2xl font-bold text-white">
            Serving Humanity with Compassion
          </h3>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-white/75">
            Every photograph and video represents our dedication to
            affordable healthcare, community development and service
            to those in need.
          </p>
        </div>
      </section>
    </InnerPage>
  );
}

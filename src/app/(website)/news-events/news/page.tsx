
"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, CalendarDays, X } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

const newsItems = [
  {
    id: 1,
    title: "Free Health Check-up Camp Organized",
    description:
      "Swami Vivekanand Medical Mission Hospital organized a free health check-up camp to provide quality healthcare services to the rural community.",
    fullNews:
      "Swami Vivekanand Medical Mission Hospital organized a free health check-up camp with the objective of providing quality healthcare services to the rural community. The camp offered health consultations, basic medical examinations and guidance on preventive healthcare. This initiative reflects the hospital's continued commitment to making affordable healthcare accessible to people in rural areas.",
    image:
      "https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-indian-doctor-woman-smiling-at-camera-png-image_12531120.png",
    date: "November 2026",
  },
  {
    id: 2,
    title: "Advanced Healthcare Services at SVMM Hospital",
    description:
      "Our hospital continues to strengthen its healthcare facilities with modern medical technology and experienced doctors.",
    fullNews:
      "Swami Vivekanand Medical Mission Hospital continues to strengthen its healthcare facilities with modern medical technology and experienced doctors. The hospital is committed to providing accessible and affordable medical services to patients through its various departments, diagnostic facilities and specialized treatment services.",
    image:
      "https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-indian-doctor-woman-smiling-at-camera-png-image_12531120.png",
    date: "October 2026",
  },
  {
    id: 3,
    title: "Community Healthcare Initiative",
    description:
      "Through our outreach programs, we continue to bring preventive and curative healthcare services closer to rural communities.",
    fullNews:
      "Through its community healthcare initiatives, Swami Vivekanand Medical Mission Hospital works to bring preventive and curative healthcare services closer to rural communities. The hospital conducts health check-up camps and mobile healthcare activities across villages, helping people access medical advice, treatment and health awareness programs.",
    image:
      "https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-indian-doctor-woman-smiling-at-camera-png-image_12531120.png",
    date: "September 2026",
  },
];

export default function News() {
  const [selectedNews, setSelectedNews] = useState<
    (typeof newsItems)[0] | null
  >(null);

  return (
    
         <InnerPage
              breadcrumbs={[
                { label: "Home", href: "/" },
                { label: "News & Events" },
                { label: "News" },
              ]}
            >
 <section className="">
      <div className=" px-5">

        {/* Heading */}
        <div className="mb-10 text-left">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Latest Updates
          </span>

          <h2 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            News & Events
          </h2>

          <p className="mx-auto mt-3  text-gray-600">
            Stay updated with the latest news, activities and initiatives
            from Swami Vivekanand Medical Mission Hospital.
          </p>
        </div>

        {/* News Cards */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {newsItems.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Image */}
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized
                  className="object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                  <CalendarDays
                    size={16}
                    className="text-[#D9580A]"
                  />
                  {item.date}
                </div>

                <h3 className="mb-3 font-[Fraunces] text-xl font-bold leading-snug text-[#101D5C] transition-colors group-hover:text-[#D9580A]">
                  {item.title}
                </h3>

                {/* Short Description */}
                <p className="mb-5 text-sm leading-7 text-gray-600">
                  {item.description.length > 90
                    ? item.description.slice(0, 90) + "..."
                    : item.description}
                </p>

                {/* Read More */}
                <button
                  onClick={() => setSelectedNews(item)}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] transition-all hover:gap-3"
                >
                  Read More
                  <ArrowRight size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* News Popup Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedNews(null)}
              aria-label="Close news popup"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#101D5C] shadow-md transition hover:bg-[#D9580A] hover:text-white"
            >
              <X size={20} />
            </button>

            {/* Popup Image */}
            <div className="relative h-64 w-full sm:h-80">
              <Image
                src={selectedNews.image}
                alt={selectedNews.title}
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            {/* Popup Content */}
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
                <CalendarDays
                  size={17}
                  className="text-[#D9580A]"
                />
                {selectedNews.date}
              </div>

              <h2 className="mb-5 font-[Fraunces] text-2xl font-bold leading-snug text-[#101D5C] sm:text-3xl">
                {selectedNews.title}
              </h2>

              <p className="text-base leading-8 text-gray-600">
                {selectedNews.fullNews}
              </p>

              <div className="mt-7 border-t border-gray-100 pt-5">
                <p className="text-sm font-semibold text-[#D9580A]">
                  Swami Vivekanand Medical Mission Hospital
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>

            </InnerPage>
   
  );
}

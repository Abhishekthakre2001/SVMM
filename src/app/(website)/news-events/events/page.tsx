
"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

const events = [
  {
    id: 1,
    title: "Free Health Check-up Camp",
    date: "November 2026",
    location: "Rural Community",
    description:
      "A free health check-up camp organized by Swami Vivekanand Medical Mission Hospital to provide medical consultations and healthcare services to people in rural areas.",
    images: [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000",
      "https://images.unsplash.com/photo-1584515933487-779824d29309?w=1000",
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=1000",
    ],
  },
  {
    id: 2,
    title: "Community Health Awareness Program",
    date: "October 2026",
    location: "Nagpur Region",
    description:
      "An awareness initiative focused on preventive healthcare, healthy living and educating communities about the importance of regular health check-ups.",
    images: [
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1000",
      "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=1000",
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1000",
    ],
  },
  {
    id: 3,
    title: "Medical Training & Workshop",
    date: "September 2026",
    location: "SVMM Hospital",
    description:
      "A medical training and knowledge-sharing workshop designed to encourage professional learning and improve healthcare delivery through collaboration.",
    images: [
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1000",
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1000",
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=1000",
    ],
  },
];

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState<
    (typeof events)[0] | null
  >(null);

  const [activeImages, setActiveImages] = useState<Record<number, number>>({});
  const [popupImageIndex, setPopupImageIndex] = useState(0);

  const changeCardImage = (eventId: number, direction: number, total: number) => {
    setActiveImages((prev) => ({
      ...prev,
      [eventId]: ((prev[eventId] || 0) + direction + total) % total,
    }));
  };

  const changePopupImage = (direction: number) => {
    if (!selectedEvent) return;

    setPopupImageIndex(
      (prev) =>
        (prev + direction + selectedEvent.images.length) %
        selectedEvent.images.length
    );
  };

  const openEvent = (event: (typeof events)[0]) => {
    setSelectedEvent(event);
    setPopupImageIndex(0);
  };

  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Education" },
      ]}
    >
      <section className="bg-gray-50 ">
        <div className="mx-auto px-5">

          {/* Section Heading */}
          <div className="mb-10 text-left">
            <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
              Our Activities
            </span>

            <h2 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
              Events & Activities
            </h2>

            <p className="mx-auto mt-3 text-gray-600">
              Explore the events, healthcare camps, workshops and community
              activities organized by Swami Vivekanand Medical Mission Hospital.
            </p>
          </div>

          {/* Event Cards */}
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const currentImage = activeImages[event.id] || 0;

              return (
                <article
                  key={event.id}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Card Image Carousel */}
                  <div className="group relative h-60 overflow-hidden">
                    <Image
                      src={event.images[currentImage]}
                      alt={event.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Previous */}
                    <button
                      onClick={() =>
                        changeCardImage(event.id, -1, event.images.length)
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow transition hover:bg-[#D9580A] hover:text-white"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    {/* Next */}
                    <button
                      onClick={() =>
                        changeCardImage(event.id, 1, event.images.length)
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow transition hover:bg-[#D9580A] hover:text-white"
                    >
                      <ChevronRight size={20} />
                    </button>

                    {/* Image Indicators */}
                    <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                      {event.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() =>
                            setActiveImages((prev) => ({
                              ...prev,
                              [event.id]: index,
                            }))
                          }
                          aria-label={`Show image ${index + 1}`}
                          className={`h-2 rounded-full transition-all ${currentImage === index
                            ? "w-6 bg-white"
                            : "w-2 bg-white/60"
                            }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6">
                    <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={16} className="text-[#D9580A]" />
                      {event.date}
                    </div>

                    <h3 className="mb-3 font-[Fraunces] text-xl font-bold leading-snug text-[#101D5C]">
                      {event.title}
                    </h3>

                    <p className="mb-5 text-sm leading-7 text-gray-600">
                      {event.description.length > 95
                        ? event.description.slice(0, 95) + "..."
                        : event.description}
                    </p>

                    <button
                      onClick={() => openEvent(event)}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] transition-all hover:gap-3"
                    >
                      View Event
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Event Details Popup */}
        {selectedEvent && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedEvent(null)}
                aria-label="Close event popup"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101D5C] shadow-md transition hover:bg-[#D9580A] hover:text-white"
              >
                <X size={21} />
              </button>

              {/* Popup Image Carousel */}
              <div className="group relative h-64 overflow-hidden bg-gray-100 sm:h-96">
                <Image
                  src={selectedEvent.images[popupImageIndex]}
                  alt={selectedEvent.title}
                  fill
                  unoptimized
                  className="object-cover"
                />

                {/* Previous */}
                <button
                  onClick={() => changePopupImage(-1)}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow transition hover:bg-[#D9580A] hover:text-white"
                >
                  <ChevronLeft size={22} />
                </button>

                {/* Next */}
                <button
                  onClick={() => changePopupImage(1)}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow transition hover:bg-[#D9580A] hover:text-white"
                >
                  <ChevronRight size={22} />
                </button>

                {/* Image Count */}
                <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-4 py-2 text-sm font-medium text-white">
                  {popupImageIndex + 1} / {selectedEvent.images.length}
                </div>
              </div>

              {/* Thumbnail Images */}
              <div className="flex gap-3 overflow-x-auto border-b border-gray-100 p-4">
                {selectedEvent.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setPopupImageIndex(index)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${popupImageIndex === index
                      ? "border-[#D9580A]"
                      : "border-transparent"
                      }`}
                  >
                    <Image
                      src={image}
                      alt={`${selectedEvent.title} ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Event Details */}
              <div className="p-6 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center gap-5 text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={17} className="text-[#D9580A]" />
                    {selectedEvent.date}
                  </span>

                  <span>
                    Location: {selectedEvent.location}
                  </span>
                </div>

                <h2 className="mb-5 font-[Fraunces] text-2xl font-bold leading-snug text-[#101D5C] sm:text-3xl">
                  {selectedEvent.title}
                </h2>

                <p className="text-base leading-8 text-gray-600">
                  {selectedEvent.description}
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

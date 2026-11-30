
"use client";

import Image from "next/image";
import { useState } from "react";
import { InnerPage } from "@/components/website/sections/inner-page";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
} from "lucide-react";

const galleryImages = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200",
    title: "Healthcare Services",
    category: "Hospital",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1584515933487-779824d29309?w=1200",
    title: "Medical Team",
    category: "Hospital",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=1200",
    title: "Patient Care",
    category: "Hospital",
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1200",
    title: "Community Program",
    category: "Events",
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=1200",
    title: "Health Awareness",
    category: "Events",
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200",
    title: "Medical Training",
    category: "Activities",
  },
  {
    id: 7,
    src: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=1200",
    title: "Healthcare Facilities",
    category: "Hospital",
  },
  {
    id: 8,
    src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200",
    title: "Medical Activities",
    category: "Activities",
  },
  {
    id: 9,
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1200",
    title: "Hospital Infrastructure",
    category: "Hospital",
  },
];

const categories = ["All", "Hospital", "Events", "Activities"];

export default function PhotoGallery() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState<
    (typeof galleryImages)[0] | null
  >(null);

  const filteredImages =
    activeCategory === "All"
      ? galleryImages
      : galleryImages.filter(
        (image) => image.category === activeCategory
      );

  const currentIndex = selectedImage
    ? filteredImages.findIndex((image) => image.id === selectedImage.id)
    : -1;

  const changeImage = (direction: number) => {
    if (currentIndex === -1) return;

    const nextIndex =
      (currentIndex + direction + filteredImages.length) %
      filteredImages.length;

    setSelectedImage(filteredImages[nextIndex]);
  };

  return (


    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Key Features" },
      ]}
    >
      <section className="bg-white p-4">
        <div className="mx-auto px-5">

          {/* Heading */}
          <div className="mb-10 text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#D9580A]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#D9580A]">
              <Images size={15} />
              Our Memories
            </span>

            <h2 className="mt-5 font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
              Photo Gallery
            </h2>

            <p className="mx-auto mt-3  text-sm leading-7 text-gray-600 md:text-base">
              A glimpse of our hospital, healthcare activities, events
              and community service initiatives.
            </p>
          </div>

          {/* Category Filters */}
          <div className="mb-9 flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => {
                  setActiveCategory(category);
                  setSelectedImage(null);
                }}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${activeCategory === category
                    ? "bg-[#101D5C] text-white shadow-md"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-[#D9580A] hover:text-[#D9580A]"
                  }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredImages.map((image) => (
              <button
                key={image.id}
                onClick={() => setSelectedImage(image)}
                className="group relative h-64 overflow-hidden rounded-xl bg-gray-100 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D9580A] sm:h-60"
              >
                <Image
                  src={image.src}
                  alt={image.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-end justify-between p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <div>
                    <h3 className="font-semibold text-white">
                      {image.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/75">
                      {image.category}
                    </p>
                  </div>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#101D5C]">
                    <Maximize2 size={17} />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Empty State */}
          {filteredImages.length === 0 && (
            <p className="py-12 text-center text-gray-500">
              No images available in this category.
            </p>
          )}

        </div>

        {/* Lightbox Popup */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => setSelectedImage(null)}
                aria-label="Close gallery"
                className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#D9580A]"
              >
                <X size={23} />
              </button>

              {/* Previous */}
              {filteredImages.length > 1 && (
                <button
                  onClick={() => changeImage(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow-lg transition hover:bg-[#D9580A] hover:text-white sm:-left-14"
                >
                  <ChevronLeft size={25} />
                </button>
              )}

              {/* Large Image */}
              <div className="relative h-[65vh] max-h-[750px] w-full overflow-hidden rounded-xl bg-black">
                <Image
                  src={selectedImage.src}
                  alt={selectedImage.title}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>

              {/* Next */}
              {filteredImages.length > 1 && (
                <button
                  onClick={() => changeImage(1)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101D5C] shadow-lg transition hover:bg-[#D9580A] hover:text-white sm:-right-14"
                >
                  <ChevronRight size={25} />
                </button>
              )}

              {/* Image Details */}
              <div className="mt-4 flex items-center justify-between gap-4 text-white">
                <div>
                  <h3 className="font-[Fraunces] text-lg font-bold">
                    {selectedImage.title}
                  </h3>
                  <p className="mt-1 text-sm text-white/60">
                    {selectedImage.category}
                  </p>
                </div>

                <span className="shrink-0 text-sm text-white/70">
                  {currentIndex + 1} / {filteredImages.length}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

    </InnerPage>

  );
}

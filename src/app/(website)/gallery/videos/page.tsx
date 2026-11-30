
"use client";

import { useState } from "react";
import { X, Play } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

const videos = [
  {
    id: 1,
    title: "Swami Vivekanand Medical Mission Hospital",
    description: "An overview of our hospital and healthcare services.",
    embedUrl: "https://www.youtube.com/embed/VIDEO_ID_1",
  },
  {
    id: 2,
    title: "Healthcare Services",
    description: "Providing quality healthcare to rural communities.",
    embedUrl: "https://www.youtube.com/embed/VIDEO_ID_2",
  },
  {
    id: 3,
    title: "Medical Health Camp",
    description: "A glimpse of our community healthcare activities.",
    embedUrl: "https://www.youtube.com/embed/VIDEO_ID_3",
  },
  {
    id: 4,
    title: "Hospital Activities",
    description: "Highlights from our hospital and medical team.",
    embedUrl: "https://www.youtube.com/embed/VIDEO_ID_4",
  },
];

export default function VideoGallery() {
  const [selectedVideo, setSelectedVideo] = useState<
    (typeof videos)[number] | null
  >(null);

  return (

    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Key Features" },
      ]}
    >

      <section className="bg-white p-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">

          {/* Heading */}
          <div className="mb-10 text-left">
            <span className="mb-3 inline-block rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-[#D9580A]">
              Our Videos
            </span>

            <h2 className="font-serif  font-bold text-[#101D5C] md:text-4xl">
              Video Gallery
            </h2>

            <p className="mx-auto mt-3  text-gray-600">
              Explore our hospital activities, healthcare services and
              community initiatives through videos.
            </p>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#F57C1F]" />
          </div>

          {/* Video Grid */}
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => {
              const videoId = video.embedUrl.split("/embed/")[1]?.split("?")[0];

              return (
                <div
                  key={video.id}
                  className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    className="relative block aspect-video w-full overflow-hidden bg-gray-100"
                    aria-label={`Play ${video.title}`}
                  >
                    <img
                      src={
                        videoId
                          ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
                          : ""
                      }
                      alt={video.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D9580A] text-white shadow-lg transition group-hover:scale-110">
                        <Play size={25} fill="currentColor" />
                      </span>
                    </div>
                  </button>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#101D5C]">
                      {video.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {video.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedVideo(video)}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#D9580A] transition hover:text-[#101D5C]"
                    >
                      <Play size={15} />
                      Watch Video
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Video Popup */}
        {selectedVideo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setSelectedVideo(null)}
          >
            <div
              className="relative w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between bg-[#101D5C] px-5 py-4">
                <h3 className="pr-4 text-lg font-semibold text-white">
                  {selectedVideo.title}
                </h3>

                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  className="rounded-full p-2 text-white transition hover:bg-white/20"
                  aria-label="Close video"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="aspect-video w-full bg-black">
                <iframe
                  key={selectedVideo.id}
                  src={`${selectedVideo.embedUrl}?autoplay=1`}
                  title={selectedVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="p-5">
                <h4 className="font-bold text-[#101D5C]">
                  {selectedVideo.title}
                </h4>
                <p className="mt-2 text-sm text-gray-600">
                  {selectedVideo.description}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </InnerPage>

  );
}

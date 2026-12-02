"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import {
  GalleryApiError,
  getYoutubeVideoId,
  listAllGalleryCategories,
  listGalleryVideos,
  type GalleryCategory,
  type GalleryVideo,
} from "@/services/gallery-api";

const pageSize = 9;

export function VideoGalleryBrowser() {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<GalleryVideo | null>(null);
  const requestKey = `${page}:${categoryId}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    listAllGalleryCategories()
      .then((result) => {
        if (active) {
          setCategories(result);
          setCategoryError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setCategoryError(cause instanceof GalleryApiError
            ? cause.message
            : "Unable to load gallery categories.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    listGalleryVideos({ page, limit: pageSize, categoryId })
      .then(({ videos: result, meta }) => {
        if (!active) return;
        setVideos(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof GalleryApiError
            ? cause.message
            : "Unable to load gallery videos.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [page, categoryId, requestKey]);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  const selectCategory = (nextCategory: string) => {
    setPage(1);
    setSelected(null);
    setCategoryId(nextCategory);
  };

  return (
    <section className="space-y-7">
      <div>
        <h2 className="font-[Fraunces] text-2xl font-bold text-[#101D5C] sm:text-3xl">
          Videos from our community
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-gray-600">
          Watch videos of our hospital, healthcare services, and community initiatives.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter videos by category">
        <button
          type="button"
          aria-pressed={!categoryId}
          onClick={() => selectCategory("")}
          className={`min-h-9 rounded-full px-4 text-xs font-semibold transition ${!categoryId ? "bg-[#101D5C] text-white" : "border border-gray-200 bg-white text-gray-700 hover:border-[#D9580A] hover:text-[#D9580A]"}`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            type="button"
            key={category.id}
            aria-pressed={categoryId === String(category.id)}
            onClick={() => selectCategory(String(category.id))}
            className={`min-h-9 rounded-full px-4 text-xs font-semibold transition ${categoryId === String(category.id) ? "bg-[#101D5C] text-white" : "border border-gray-200 bg-white text-gray-700 hover:border-[#D9580A] hover:text-[#D9580A]"}`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {categoryError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{categoryError}</p>}
      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div role="status" className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center text-sm text-gray-500">
          Loading gallery videos...
        </div>
      ) : videos.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const videoId = getYoutubeVideoId(video.embed_url);
            return (
              <article
                key={video.id}
                className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => setSelected(video)}
                  aria-label={`Play ${video.title}`}
                  className="relative block aspect-video w-full overflow-hidden bg-gray-100"
                >
                  {videoId && (
                    <Image
                      src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                    <span className="flex size-14 items-center justify-center rounded-full bg-[#D9580A] text-white shadow-lg transition group-hover:scale-110">
                      <Play size={24} fill="currentColor" />
                    </span>
                  </span>
                </button>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#D9580A]">
                    {video.category_name}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#101D5C]">{video.title}</h3>
                  {video.description && (
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">
                      {video.description}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(video)}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#D9580A] transition hover:text-[#101D5C]"
                  >
                    <Play size={15} /> Watch video
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <Play size={28} className="mx-auto text-gray-400" />
          <h3 className="mt-3 font-semibold text-[#101D5C]">No videos to show</h3>
          <p className="mt-1 text-sm text-gray-500">
            {categoryId ? "There are no videos in this category yet." : "Gallery videos will appear here soon."}
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Video gallery pages" className="flex items-center justify-between gap-3 border-t border-gray-200 pt-5">
          <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </nav>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <button
            type="button"
            aria-label="Close video"
            onClick={() => setSelected(null)}
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={22} />
          </button>
          <div className="w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="relative aspect-video bg-black">
              <iframe
                key={selected.id}
                src={`${selected.embed_url}?autoplay=1`}
                title={selected.title}
                className="absolute inset-0 h-full w-full"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#D9580A]">
                {selected.category_name}
              </p>
              <h3 className="mt-1 font-bold text-[#101D5C]">{selected.title}</h3>
              {selected.description && (
                <p className="mt-2 text-sm leading-6 text-gray-600">{selected.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

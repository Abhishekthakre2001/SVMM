"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import {
  GalleryApiError,
  getGalleryImageUrl,
  listGalleryCategories,
  listGalleryImages,
  type GalleryCategory,
  type GalleryImage,
} from "@/services/gallery-api";

const pageSize = 12;

export function GalleryBrowser() {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const requestKey = `${page}:${categoryId}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    listGalleryCategories({ page: 1, limit: 100 })
      .then(({ categories: result }) => {
        if (active) {
          setCategories(result);
          setCategoryError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setCategoryError(cause instanceof GalleryApiError ? cause.message : "Unable to load gallery categories.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    listGalleryImages({ page, limit: pageSize, categoryId })
      .then(({ images: result, meta }) => {
        if (!active) return;
        setImages(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof GalleryApiError ? cause.message : "Unable to load the gallery.");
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
      if (event.key === "ArrowRight") {
        const index = images.findIndex((image) => image.id === selected.id);
        setSelected(images[(index + 1) % images.length] ?? selected);
      }
      if (event.key === "ArrowLeft") {
        const index = images.findIndex((image) => image.id === selected.id);
        setSelected(images[(index - 1 + images.length) % images.length] ?? selected);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images, selected]);

  const selectCategory = (nextCategory: string) => {
    setPage(1);
    setSelected(null);
    setCategoryId(nextCategory);
  };

  return (
    <section className="space-y-7">
      <div>
        <h2 className="font-[Fraunces] text-2xl font-bold text-[#101D5C] sm:text-3xl">Moments from our community</h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-gray-600">
          Browse photographs of our hospital, healthcare activities, and community initiatives.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter gallery by category">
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
        <div role="status" className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center text-sm text-gray-500">Loading gallery photos...</div>
      ) : images.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <button
              type="button"
              key={image.id}
              onClick={() => setSelected(image)}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 text-left shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9580A]"
              aria-label={`View ${image.ititle}`}
            >
              <Image src={getGalleryImageUrl(image.image)} alt={image.ititle} fill unoptimized className="object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-12 text-sm font-semibold text-white">
                {image.ititle}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <Images size={28} className="mx-auto text-gray-400" />
          <h3 className="mt-3 font-semibold text-[#101D5C]">No photos to show</h3>
          <p className="mt-1 text-sm text-gray-500">
            {categoryId ? "There are no photos in this category yet." : "Gallery photos will appear here soon."}
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Gallery pages" className="flex items-center justify-between gap-3 border-t border-gray-200 pt-5">
          <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50">
              <ChevronLeft size={14} /> Previous
            </button>
            <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50">
              Next <ChevronRight size={14} />
            </button>
          </div>
        </nav>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.ititle}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <button type="button" aria-label="Close image viewer" onClick={() => setSelected(null)} className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <X size={22} />
          </button>
          <div className="relative h-[70vh] w-full max-w-6xl">
            <Image src={getGalleryImageUrl(selected.image)} alt={selected.ititle} fill unoptimized className="object-contain" sizes="100vw" />
          </div>
          <div className="absolute inset-x-4 bottom-4 text-center text-white">
            <p className="font-semibold">{selected.ititle}</p>
            <p className="mt-1 text-xs text-white/70">{selected.category_name}</p>
          </div>
        </div>
      )}
    </section>
  );
}

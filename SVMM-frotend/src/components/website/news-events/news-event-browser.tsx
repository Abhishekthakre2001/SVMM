"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  ContentApiError,
  getContentFileUrl,
  listEvents,
  listNews,
  type NewsEventItem,
} from "@/services/news-events-api";

type ContentKind = "news" | "events";
const pageSize = 9;

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function NewsEventBrowser({ kind }: { kind: ContentKind }) {
  const isNews = kind === "news";
  const label = isNews ? "news" : "events";
  const [items, setItems] = useState<NewsEventItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<NewsEventItem | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const requestKey = `${page}:${kind}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    const request = isNews
      ? listNews({ page, limit: pageSize }).then((result) => ({
        items: result.news,
        meta: result.meta,
      }))
      : listEvents({ page, limit: pageSize }).then((result) => ({
        items: result.events,
        meta: result.meta,
      }));
    request
      .then((result) => {
        if (!active) return;
        setItems(result.items);
        setTotalPages(result.meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ContentApiError ? cause.message : `Unable to load ${label}.`);
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [isNews, page, requestKey, label]);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowRight") {
        setActiveImage((current) => (current + 1) % Math.max(selected.images.length, 1));
      }
      if (event.key === "ArrowLeft") {
        setActiveImage((current) =>
          (current - 1 + Math.max(selected.images.length, 1)) % Math.max(selected.images.length, 1));
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  const openItem = (item: NewsEventItem) => {
    setSelected(item);
    setActiveImage(0);
  };

  const changeImage = (direction: number) => {
    if (!selected || selected.images.length < 2) return;
    setActiveImage((current) =>
      (current + direction + selected.images.length) % selected.images.length);
  };

  return (
    <section className="space-y-7">
      {loading ? (
        <div role="status" className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center text-sm text-gray-500">
          Loading {label}...
        </div>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : items.length ? (
        <>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article key={item.id} className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <button type="button" onClick={() => openItem(item)} aria-label={`Read ${item.title}`} className="relative block h-56 w-full overflow-hidden bg-gray-100 text-left">
                  {item.images[0] && (
                    <Image
                      src={getContentFileUrl(item.images[0])}
                      alt={item.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  )}
                  {item.images.length > 1 && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
                      {item.images.length} photos
                    </span>
                  )}
                </button>
                <div className="p-6">
                  <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                    <CalendarDays size={16} className="text-[#D9580A]" />
                    <time dateTime={item.date}>{formatDate(item.date)}</time>
                  </div>
                  <h3 className="mb-3 font-[Fraunces] text-xl font-bold leading-snug text-[#101D5C] transition-colors group-hover:text-[#D9580A]">
                    {item.title}
                  </h3>
                  <p className="mb-5 text-sm leading-7 text-gray-600">
                    {item.description.length > 150 ? `${item.description.slice(0, 150)}...` : item.description}
                  </p>
                  <button type="button" onClick={() => openItem(item)} className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] transition-all hover:gap-3">
                    {isNews ? "Read more" : "View event"} <ArrowRight size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label={`${label} pages`} className="flex items-center justify-between border-t border-gray-200 pt-5">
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
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <h3 className="font-semibold text-[#101D5C]">No {label} published yet</h3>
          <p className="mt-1 text-sm text-gray-500">New updates will appear here when published.</p>
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <button type="button" onClick={() => setSelected(null)} aria-label="Close details" className="absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-white text-[#101D5C] shadow-md hover:bg-[#D9580A] hover:text-white">
              <X size={21} />
            </button>
            {selected.images.length > 0 && (
              <>
                <div className="group relative h-64 overflow-hidden bg-gray-100 sm:h-96">
                  <Image src={getContentFileUrl(selected.images[activeImage])} alt={selected.title} fill unoptimized className="object-cover" />
                  {selected.images.length > 1 && (
                    <>
                      <button type="button" onClick={() => changeImage(-1)} aria-label="Previous image" className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#101D5C] shadow hover:bg-[#D9580A] hover:text-white">
                        <ChevronLeft size={22} />
                      </button>
                      <button type="button" onClick={() => changeImage(1)} aria-label="Next image" className="absolute right-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#101D5C] shadow hover:bg-[#D9580A] hover:text-white">
                        <ChevronRight size={22} />
                      </button>
                      <span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white">
                        {activeImage + 1} / {selected.images.length}
                      </span>
                    </>
                  )}
                </div>
                {selected.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto border-b border-gray-100 p-4">
                    {selected.images.map((image, index) => (
                      <button key={image} type="button" onClick={() => setActiveImage(index)} aria-label={`Show image ${index + 1}`} className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 ${activeImage === index ? "border-[#D9580A]" : "border-transparent"}`}>
                        <Image src={getContentFileUrl(image)} alt="" fill unoptimized className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
                <CalendarDays size={17} className="text-[#D9580A]" />
                <time dateTime={selected.date}>{formatDate(selected.date)}</time>
              </div>
              <h2 className="mb-5 font-[Fraunces] text-2xl font-bold leading-snug text-[#101D5C] sm:text-3xl">{selected.title}</h2>
              <p className="whitespace-pre-line text-base leading-8 text-gray-600">{selected.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

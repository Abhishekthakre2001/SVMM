"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Fraunces } from "next/font/google";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { galleryImages } from "../../../constants/home-content";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

/* Bento layout on desktop; repeats every 6 photos */
const spans = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "",
  "md:col-span-3",
];

/* src/components/website/home/hospital-gallery.tsx */
export function HospitalGallery() {
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const total = galleryImages.length;

  const close = useCallback(() => {
    setIndex(null);
    lastTrigger.current?.focus();
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + total) % total)),
    [total],
  );

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  if (total === 0) {
    return (
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <h2 className={`${display.className} text-3xl font-semibold leading-[1.1] tracking-tight text-[#101D5C] sm:text-4xl lg:text-[2.75rem]`}>
            A look inside our hospital.
          </h2>
          <p className="mt-4 text-base leading-7 text-[#4A5275]">
            Hospital photos will appear here once they are added.
          </p>
        </div>
      </section>
    );
  }
  const active = index !== null ? galleryImages[index] : null;

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl">
        <h2 className={`${display.className} text-3xl font-semibold leading-[1.1] tracking-tight text-[#101D5C] sm:text-4xl lg:text-[2.75rem]`}>
          A look inside our hospital.
        </h2>
        <p className="mt-4 text-base leading-7 text-[#4A5275]">
          Our wards, units and services at the Khapri campus. Select a photo to view it larger.
        </p>
      </div>

      <ul className="mt-12 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:grid-cols-4 md:gap-4">
        {galleryImages.map((img, i) => (
          <li key={i} className={spans[i % spans.length]}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setIndex(i);
              }}
              aria-label={`View larger: ${img.caption}`}
              className={`group relative block size-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]${i % 6 === 0 ? " md:rounded-tl-[3.5rem] md:rounded-br-[3.5rem]" : ""}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width:768px) 33vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/85 via-[#101D5C]/10 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 text-left text-sm font-semibold text-white">
                {img.caption}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F57C1F] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Expand size={14} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.caption}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0A1240]/95 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#101D5C]">
              <Image src={active.src} alt={active.alt} fill sizes="90vw" className="object-contain" priority />
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-white">
              {active.caption}
              <span className="ml-2 font-normal text-white/60">
                {(index ?? 0) + 1} / {total}
              </span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute -top-3 right-0 grid size-11 -translate-y-full place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#F57C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:-right-3"
            >
              <X size={20} />
            </button>
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-[#101D5C]/80 text-white transition hover:bg-[#F57C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-[#101D5C]/80 text-white transition hover:bg-[#F57C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
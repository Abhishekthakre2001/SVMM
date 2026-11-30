"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play, ShieldCheck } from "lucide-react";
import type { Empanelment } from "../../../constants/home-content";

/* src/components/website/home/empanelment-carousel.tsx */
export function EmpanelmentCarousel({ items }: { items: Empanelment[] }) {
  const total = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // user pressed pause
  const [hovering, setHovering] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const autoplay = total > 1 && !paused && !hovering && !reduced;

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), 4000);
    return () => clearInterval(id);
  }, [autoplay, total]);

  const go = (i: number) => setIndex((i + total) % total);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Empanelments"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      className="relative"
    >
      {/* Decorative offset frame */}
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -right-3 size-full rounded-tl-[3rem] rounded-br-[3rem] rounded-tr-2xl rounded-bl-2xl border-2 border-[#F57C1F]/40"
      />

      <div className="relative overflow-hidden rounded-tl-[3rem] rounded-br-[3rem] rounded-tr-2xl rounded-bl-2xl border border-[#F57C1F]/25 bg-white shadow-[0_24px_60px_rgba(16,29,92,0.14)]">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
          aria-live={autoplay ? "off" : "polite"}
        >
          {items.map((item, i) => (
            <div
              key={item.name}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${total}: ${item.name}`}
              aria-hidden={i !== index}
              className="w-full shrink-0"
            >
              <div className="grid h-64 place-items-center bg-gradient-to-b from-white to-[#FFF7EE] p-8 sm:h-80 sm:p-12">
                {item.logo ? (
                  <Image
                    src={item.logo}
                    alt={`${item.name} logo`}
                    width={200}
                    height={200}
                    // className="size-full object-cover"
                  />
                ) : (
                  <span className="grid size-32 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white shadow-[0_14px_34px_rgba(245,124,31,0.45)] sm:size-40">
                    <ShieldCheck size={64} strokeWidth={1.5} />
                  </span>
                )}
              </div>
              {/* <div className="border-t border-[#F57C1F]/20 bg-[#FFFCF8] px-6 py-5 sm:px-8">
                <p className="text-lg font-semibold leading-snug text-[#101D5C]">{item.name}</p>
                {item.category && (
                  <p className="mt-1.5 inline-block rounded-full bg-[#FFEEDD] px-3 py-0.5 text-xs font-semibold text-[#D9580A]">
                    {item.category}
                  </p>
                )}
              </div> */}
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous empanelment"
              className="absolute left-3 top-[7.5rem] grid size-11 place-items-center rounded-full bg-white/90 text-[#101D5C] shadow-md ring-1 ring-[#F57C1F]/25 transition hover:bg-[#F57C1F] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F3FA3] sm:top-36"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next empanelment"
              className="absolute right-3 top-[7.5rem] grid size-11 place-items-center rounded-full bg-white/90 text-[#101D5C] shadow-md ring-1 ring-[#F57C1F]/25 transition hover:bg-[#F57C1F] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F3FA3] sm:top-36"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="relative mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {items.map((item, i) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to ${item.name}`}
                aria-current={i === index}
                className={`h-2.5 rounded-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3] ${
                  i === index ? "w-8 bg-[#F57C1F]" : "w-2.5 bg-[#101D5C]/25 hover:bg-[#101D5C]/50"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm font-medium text-[#4A5275]">
            <span aria-hidden="true">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Start automatic slideshow" : "Pause automatic slideshow"}
              className="grid size-9 place-items-center rounded-full border border-[#101D5C]/20 bg-white text-[#101D5C] transition hover:bg-[#101D5C] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]"
            >
              {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
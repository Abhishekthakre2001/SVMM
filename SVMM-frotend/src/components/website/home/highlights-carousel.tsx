"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Fraunces } from "next/font/google";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
    highlights as bundledHighlights,
    type Highlight,
} from "../../../constants/home-content";
import {
    HomeHighlightApiError,
    getHomeHighlightImageUrl,
    listPublicHomeHighlights,
    type HomeHighlightImageKey,
} from "../../../services/home-highlights-api";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const INTERVAL = 6000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeToReducedMotion = (onChange: () => void) => {
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
};
const getReducedMotionSnapshot = () =>
    window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerReducedMotionSnapshot = () => false;
const imageIndexes: Record<HomeHighlightImageKey, number> = {
    "hospital-1": 0,
    "hospital-2": 1,
    "hospital-3": 2,
};
type CarouselSlide = Highlight & { id: number | string };
const fallbackSlides: CarouselSlide[] = bundledHighlights.map((slide, index) => ({
    ...slide,
    id: `fallback-${index}`,
}));

/* src/components/website/home/highlights-carousel.tsx  (image carousel) */
export function HighlightsCarousel() {
    const [slides, setSlides] = useState<CarouselSlide[]>(fallbackSlides);
    const [loadError, setLoadError] = useState("");
    const [loading, setLoading] = useState(true);
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hovering, setHovering] = useState(false);
    const reduced = useSyncExternalStore(
        subscribeToReducedMotion,
        getReducedMotionSnapshot,
        getServerReducedMotionSnapshot,
    );

    useEffect(() => {
        let active = true;
        listPublicHomeHighlights()
            .then((highlights) => {
                if (!active) return;
                const nextSlides = highlights.map((highlight) => ({
                    ...bundledHighlights[imageIndexes[highlight.image_key]],
                    id: highlight.id,
                    title: highlight.title,
                    description: highlight.description,
                    image: highlight.image_url
                        ? getHomeHighlightImageUrl(highlight.image_url)
                        : bundledHighlights[imageIndexes[highlight.image_key]].image,
                }));
                setSlides(nextSlides);
                setIndex((current) =>
                    nextSlides.length ? current % nextSlides.length : 0,
                );
                setLoadError("");
            })
            .catch((cause: unknown) => {
                if (active) {
                    setLoadError(
                        cause instanceof HomeHighlightApiError
                            ? cause.message
                            : "Unable to load the latest homepage highlights.",
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const total = slides.length;
    const autoplay = total > 1 && !paused && !hovering && !reduced;

    useEffect(() => {
        if (!autoplay) return;
        const id = setTimeout(() => setIndex((i) => (i + 1) % total), INTERVAL);
        return () => clearTimeout(id);
    }, [autoplay, index, total]);

    if (total === 0 && !loadError) return null;
    const go = (i: number) => {
        if (total > 0) setIndex((i + total) % total);
    };
    const navBtn =
        "grid size-12 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition hover:border-[#F57C1F] hover:bg-[#F57C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

    return (
        <section
            aria-roledescription="carousel"
            aria-label="Hospital highlights"
            aria-busy={loading}
            className="mx-auto max-w-[1400px] px-4 pb-14 pt-2 sm:px-6 sm:pb-20 lg:px-8"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={() => setHovering(false)}
            onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(index + 1);
                if (e.key === "ArrowLeft") go(index - 1);
            }}
        >
            {loadError && (
                <p role="alert" className="mb-3 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
                    Homepage highlights could not be refreshed: {loadError} Showing the bundled highlights instead.
                </p>
            )}
            {total > 0 && (
                <div className="relative isolate h-[540px] overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] shadow-[0_40px_90px_rgba(16,29,92,0.35)] sm:h-[580px] lg:h-[640px]">
                    {/* Image layers */}
                    <div aria-live={autoplay ? "off" : "polite"}>
                        {slides.map((s, i) => {
                            const active = i === index;
                            return (
                                <article
                                    key={s.id}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${i + 1} of ${total}: ${s.title}`}
                                    aria-hidden={!active}
                                    className={`absolute inset-0 transition-[opacity,visibility] duration-1000 motion-reduce:transition-none ${active ? "visible opacity-100" : "invisible opacity-0"
                                        }`}
                                >
                                    <Image
                                        src={s.image}
                                        alt={s.imageAlt}
                                        fill
                                        priority={i === 0}
                                        unoptimized={typeof s.image === "string"}
                                        sizes="(min-width:1400px) 1400px, 100vw"
                                        className={`object-contain ${active && !reduced ? "animate-[hl-zoom_9s_ease-out_forwards]" : ""
                                            }`}
                                    />
                                    {/* Readability overlays */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-[#101D5C]/90 via-[#101D5C]/55 to-transparent" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/85 via-transparent to-transparent" />

                                    {/* Caption */}
                                    <div className="absolute inset-x-0 bottom-0 p-7 pb-28 sm:p-10 sm:pb-28 lg:p-14 lg:pb-28">
                                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FFB066]">
                                            <span aria-hidden="true" className="h-px w-8 bg-[#F57C1F]" />
                                            Highlight {String(i + 1).padStart(2, "0")}
                                        </p>
                                        <h2 className={`${display.className} mt-3 max-w-xl text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl`}>
                                            {s.title}
                                        </h2>
                                        <p className="mt-4 max-w-lg text-base leading-7 text-white/80">{s.description}</p>
                                        {/* <Link
                                        href={s.href}
                                        tabIndex={active ? 0 : -1}
                                        className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(245,124,31,0.45)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    >
                                        {s.cta}
                                        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                                    </Link> */}
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {/* Counter */}
                    <p aria-hidden="true" className="absolute right-6 top-6 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur-md sm:right-8 sm:top-8">
                        {String(index + 1).padStart(2, "0")} <span className="text-white/50">/ {String(total).padStart(2, "0")}</span>
                    </p>

                    {total > 1 && (
                        <>
                            {/* Thumbnails (desktop) */}

                            <ul className="absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
                                {slides.map((s, i) => (
                                    <li key={s.id}>
                                        <button
                                            type="button"
                                            onClick={() => setIndex(i)}
                                            aria-label={`Show slide ${i + 1}: ${s.title}`}
                                            aria-current={i === index ? "true" : undefined}
                                            className={`relative block h-[88px] w-36 overflow-hidden rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg bg-[#101D5C] transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${i === index
                                                ? "scale-105 ring-[3px] ring-[#F57C1F]"
                                                : "opacity-70 ring-1 ring-white/30 hover:opacity-100"
                                                }`}
                                        >
                                            <Image
                                                src={s.image}
                                                alt=""
                                                fill
                                                unoptimized={typeof s.image === "string"}
                                                sizes="144px"
                                                className="object-cover"
                                            />
                                        </button>
                                    </li>
                                ))}
                            </ul>


                            {/* Controls */}
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-7 sm:p-10 lg:px-14 lg:py-9">
                                <div className="flex items-center gap-2" role="group" aria-label="Choose slide">
                                    {slides.map((s, i) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setIndex(i)}
                                            aria-label={`Go to slide ${i + 1}`}
                                            aria-current={i === index}
                                            className="group relative h-8 w-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-14"
                                        >
                                            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50">
                                                <span
                                                    key={`${i}-${index}-${autoplay}`}
                                                    className="block h-full origin-left rounded-full bg-[#F57C1F]"
                                                    style={
                                                        i < index
                                                            ? { transform: "scaleX(1)" }
                                                            : i === index
                                                                ? autoplay
                                                                    ? { animation: `hl-progress ${INTERVAL}ms linear forwards` }
                                                                    : { transform: "scaleX(1)" }
                                                                : { transform: "scaleX(0)" }
                                                    }
                                                />
                                            </span>
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Start automatic slideshow" : "Pause automatic slideshow"} className={`${navBtn} !size-10`}>
                                        {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                                    </button>
                                    <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className={navBtn}>
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className={navBtn}>
                                        <ChevronRight size={20} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
            <style>{`@keyframes hl-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes hl-zoom{from{transform:scale(1)}to{transform:scale(1.07)}}`}</style>
        </section>
    );
}
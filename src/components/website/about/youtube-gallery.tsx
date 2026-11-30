"use client";

import { useState } from "react";
import { Play } from "lucide-react";

export type VideoItem = { id: string; title: string };

/*
  Click-to-load: no YouTube code runs until a visitor presses play,
  and the privacy-friendly youtube-nocookie domain is used.
*/
export function YoutubeGallery({ videos }: { videos: VideoItem[] }) {
  const [activeId, setActiveId] = useState(videos[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);

  if (videos.length === 0) return null;
  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  function select(id: string) {
    setActiveId(id);
    setPlaying(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      {/* Main player */}
      <div className="overflow-hidden rounded-[1.75rem] border border-[#F57C1F]/25 bg-[#101D5C] shadow-[0_30px_70px_rgba(16,29,92,0.28)]">
        <div className="relative aspect-video w-full bg-black">
          {playing ? (
            <iframe
              key={active.id}
              src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0`}
              title={active.title}
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play video: ${active.title}`}
              className="group absolute inset-0 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#F57C1F]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${active.id}/hqdefault.jpg`}
                alt=""
                className="size-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/80 via-transparent to-transparent" />
              <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#FFA24D] to-[#E2610B] text-white shadow-[0_12px_40px_rgba(245,124,31,0.6)] transition-transform group-hover:scale-110">
                <Play size={30} fill="currentColor" className="ml-1" />
              </span>
            </button>
          )}
        </div>
        <p className="px-6 py-4 text-base font-semibold text-white">{active.title}</p>
      </div>

      {/* Playlist */}
      <ul className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto pr-1">
        {videos.map((v) => {
          const current = v.id === active.id;
          return (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => select(v.id)}
                aria-current={current}
                className={`flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] ${
                  current
                    ? "border-[#F57C1F] bg-[#FFEEDD]"
                    : "border-[#F57C1F]/20 bg-white hover:border-[#F57C1F]/60 hover:bg-[#FFF7EE]"
                }`}
              >
                <span className="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-[#101D5C]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                  <span className="absolute inset-0 grid place-items-center bg-[#101D5C]/30">
                    <Play size={18} fill="white" className="text-white" />
                  </span>
                </span>
                <span className="text-sm font-semibold leading-5 text-[#101D5C]">
                  {v.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
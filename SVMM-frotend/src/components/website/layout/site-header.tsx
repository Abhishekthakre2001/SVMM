import Image from "next/image";
import Link from "next/link";
import { Fraunces, Noto_Serif_Devanagari } from "next/font/google";
import { ArrowUpRight, Phone, Siren } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteNavigation } from "@/components/website/navigation/site-navigation";

/*
  Palette (from the Swami Vivekanand Medical Mission logo)
  saffron #F57C1F   deep saffron #D9580A   petal tint #FFEEDD
  royal   #1F3FA3   navy #101D5C
*/

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const devanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["600"],
  display: "swap",
});

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40">
      {/* Utility bar */}
      <div className="relative bg-gradient-to-r from-[#101D5C] via-[#17298A] to-[#101D5C] text-white">
        <div className="mx-auto flex min-h-10 max-w-[1400px] items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
          <p
            className={`${devanagari.className} hidden items-center gap-2 text-sm text-[#FFB066] sm:flex`}
          >
            <span aria-hidden="true" className="size-1.5 rotate-45 bg-[#F57C1F]" />
            SWAMI VIVEKANAND MEDICAL MISSION HOSPITAL
            MULTISPECIALITY, SURGICAL, CRITICAL CARE.
          </p>

          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-5">
            {siteConfig.phone && (
              <a
                href={`tel:${siteConfig.phone}`}
                className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]"
              >
                <Phone size={13} />
                {siteConfig.phone}
              </a>
            )}
            {siteConfig.emergencyPhone && (
              <a
                href={`tel:${siteConfig.emergencyPhone}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-3 py-1 font-semibold text-white shadow-[0_4px_14px_rgba(245,124,31,0.45)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Siren size={13} />
                Emergency {siteConfig.emergencyPhone}
              </a>
            )}
            {!siteConfig.phone && !siteConfig.emergencyPhone && (
              <Link
                href="/contact"
                className="ml-auto inline-flex items-center gap-1 text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]"
              >
                Contact &amp; directions <ArrowUpRight size={13} />
              </Link>
            )}
            <Link
              href="/donate"
              className="ml-auto inline-flex items-center gap-2 rounded-md bg-[#F57C1F] px-4 py-1 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#e66d12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]"
            >
              Donate Online <ArrowUpRight size={15} />
            </Link>
          </div>


        </div>
        {/* Saffron thread under the utility bar */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#D9580A] via-[#FFA24D] to-[#D9580A]"
        />
      </div>

      {/* Main bar */}
      <div className="relative border-b border-[#F57C1F]/20 bg-[#FFFCF8]/90 shadow-[0_10px_30px_rgba(16,29,92,0.08)] backdrop-blur-xl">
        {/* Faint petal glow behind the logo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 top-1/2 size-40 -translate-y-1/2 rounded-full bg-[#FFEEDD] blur-2xl"
        />
        <div className="relative mx-auto flex min-h-[84px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="group flex min-w-0 items-center gap-3 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F57C1F]"
          >
            <span className="relative grid size-[60px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FFA24D] via-[#F57C1F] to-[#D9580A] p-[3px] shadow-[0_8px_20px_rgba(245,124,31,0.35)] transition-transform duration-300 group-hover:scale-105">
              <span className="relative block size-full overflow-hidden rounded-full bg-white ring-2 ring-white">
                <Image
                  src="/SVMMlogo.jpg"
                  alt=""
                  fill
                  priority
                  sizes="60px"
                  className="object-cover"
                />
              </span>
            </span>
            <span
              className={`${display.className} line-clamp-2 max-w-[15rem] text-[17px] font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-lg`}
            >
              Swami Vivekanand <br />Medical Mission
            </span>
          </Link>
          <SiteNavigation />
        </div>
      </div>
    </header>
  );
}
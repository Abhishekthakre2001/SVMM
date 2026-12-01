import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fraunces, Noto_Serif_Devanagari } from "next/font/google";
import svmmLogo from "../assets/SVMMlogo.jpg";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FlaskConical,
  HeartPulse,
  MapPin,
  Siren,
  Stethoscope,
  UserRound,
  UsersRound,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { AboutSection } from "@/components/website/home/about-section";
import { HospitalGallery } from "@/components/website/home/hospital-gallery";
import { EmpanelmentSection } from "@/components/website/home/empanelment-section";
import { NewsEventsSection } from "@/components/website/home/news-events-section";
import { HighlightsCarousel } from "@/components/website/home/highlights-carousel";

/*
  Palette (from the Swami Vivekanand Medical Mission logo)
  saffron #F57C1F   deep saffron #D9580A   petal tint #FFEEDD
  royal   #1F3FA3   navy #101D5C           paper #FFFCF8
*/

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const devanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { absolute: siteConfig.name },
  description:
    "Find institutional healthcare information, patient resources, and service directories.",
};

const informationLinks = [
  { icon: Stethoscope, title: "Departments", description: "Explore department information and specialty directories published by the institution.", href: "/departments" },
  { icon: HeartPulse, title: "Features", description: "Explore verified information about available services, healthcare features, and care resources.", href: "/about/key-features", },
  { icon: UsersRound, title: "Find a doctor", description: "View clinician profiles and their associated departments.", href: "/departments" },
  { icon: CalendarDays, title: "Plan your visit", description: "Find appointment, patient, and visitor information in one place.", href: "/patient-care/plan-your-visit" },
];

const featureHighlights = [
  {
    icon: Stethoscope,
    title: "All Specialities",
    description: "Explore care across our hospital departments.",
  },
  {
    icon: UserRound,
    title: "Qualified Doctors",
    description: "Find doctors and learn about their specialties.",
  },
  {
    icon: Siren,
    title: "Emergency Departments",
    description: "Emergency care and patient support when you need it.",
  },
  {
    icon: Clock3,
    title: "24-Hour Services",
    description: "Pathology, radiology, and ambulance services available 24/7.",
  },
];

const patientLinks = [
  // ["Appointments", "/patient-care/appointments"],
  ["Plan your visit", "/patient-care/plan-your-visit"],
  ["Departments & Specialities", "/departments"],
  // ["Patient support", "/patient-care/patient-support"],
];

const petals = Array.from({ length: 16 }, (_, i) => i * (360 / 16));
const leaf = "rounded-tl-[2.75rem] rounded-br-[2.75rem] rounded-tr-xl rounded-bl-xl";

function Heading({ title, description, light = false }: { title: string; description?: string; light?: boolean }) {
  return (
    <div className="max-w-2xl">
      <h2 className={`${display.className} text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem] ${light ? "text-white" : "text-[#101D5C]"}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-7 ${light ? "text-white/75" : "text-[#4A5275]"}`}>{description}</p>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="bg-[#FFFCF8] text-[#101D5C]">
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute -left-40 -top-40 -z-10 size-[520px] rounded-full bg-[#FFEEDD] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-72 w-[60%] bg-gradient-to-l from-[#1F3FA3]/10 to-transparent blur-2xl" />
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#F57C1F]/30 bg-white px-4 py-2 text-sm font-medium text-[#D9580A] shadow-sm">
              <span className="size-2 rounded-full bg-[#F57C1F]" />
              Swami Vivekanand Medical Mission, Nagpur
            </p>
            <h1 className={`${display.className} mt-7 max-w-[16ch] text-[clamp(2.8rem,6vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.035em]`}>
              Healthcare rooted in{" "}
              <span className="bg-gradient-to-r from-[#F57C1F] to-[#D9580A] bg-clip-text italic text-transparent">service to people.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#4A5275] sm:text-lg sm:leading-8">
              Explore our departments, meet our doctors, and plan your visit with clear information published by the institution.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/departments" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-7 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(245,124,31,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(245,124,31,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3]">
                Explore departments
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              {/* <Link href="/patient-care/plan-your-visit" className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#1F3FA3] px-6 text-sm font-semibold text-[#1F3FA3] transition-colors hover:bg-[#1F3FA3] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]">
                Plan a visit <ArrowUpRight size={15} />
              </Link> */}
            </div>
            <p className="mt-8 text-sm text-[#4A5275]">
              Need assistance?{" "}
              <Link
                href="/contact"
                className="font-semibold text-[#1F3FA3] underline decoration-[#F57C1F] decoration-2 underline-offset-4"
              >
                Contact Us
              </Link>
            </p>
          </div>

          <div className="mx-auto w-full max-w-[520px]">
            <div className="relative aspect-square w-full [container-type:size]">
              <div className="absolute inset-0 motion-safe:animate-[spin_120s_linear_infinite]" aria-hidden="true">
                {petals.map((deg, i) => (
                  <div key={deg} className="absolute left-1/2 top-1/2 size-0" style={{ transform: `rotate(${deg}deg)` }}>
                    <span
                      className="absolute block shadow-[0_6px_14px_rgba(217,88,10,0.25)]"
                      style={{
                        width: "12cqw",
                        height: "12cqw",
                        left: "-6cqw",
                        top: "-47cqw",
                        borderRadius: "0 50% 50% 50%",
                        transform: "rotate(45deg) scaleY(1.25)",
                        background: i % 2 === 0 ? "linear-gradient(160deg,#FFA24D,#F57C1F)" : "linear-gradient(160deg,#F57C1F,#D9580A)",
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="absolute inset-[17%] rounded-full bg-[#1F3FA3] p-[2.2%] shadow-[0_30px_70px_rgba(16,29,92,0.35)]">
                <div className="relative size-full overflow-hidden rounded-full bg-white">
                  <Image src={svmmLogo} alt="Swami Vivekanand Medical Mission, Nagpur logo" fill priority sizes="(min-width:1024px) 360px, 70vw" className="scale-[1.02] object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS CAROUSEL (component) */}
      <HighlightsCarousel />

      {/* MOTTO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#D9580A] via-[#F57C1F] to-[#FF9A3D] text-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1.2px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto flex max-w-[1400px] flex-col items-center gap-3 px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <p className={`${devanagari.className} text-[clamp(2.2rem,6vw,4.5rem)] font-bold leading-tight`}>शिवभावे जीवसेवा</p>
          <p className="max-w-xl text-sm leading-6 text-white/90 sm:text-base">
            Serving every living being as a form of worship. This is the idea our mission was founded on.
          </p>
        </div>
      </section>

      {/* ABOUT US (component) */}
      <AboutSection />

      {/* HOSPITAL FEATURES */}
      <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureHighlights.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className={`border border-[#F57C1F]/20 bg-white p-6 ${leaf}`}
            >
              <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white shadow-md">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h2 className={`${display.className} mt-5 text-xl font-semibold tracking-tight text-[#101D5C]`}>
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#4A5275]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>



      {/* HOSPITAL GALLERY (component) */}
      <HospitalGallery />


      {/* EXPLORE */}
      <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <Heading title="Find the information you need." description="Start with a directory or resource. Content appears here as it is reviewed and published by the institution." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {informationLinks.map(({ icon: Icon, title, description, href }) => (
            <Link key={title} href={href} className={`group relative flex min-h-[250px] flex-col overflow-hidden border border-[#F57C1F]/20 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-[#101D5C] hover:shadow-[0_24px_50px_rgba(16,29,92,0.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] ${leaf}`}>
              <span className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-[#FFEEDD] transition-colors group-hover:bg-[#F57C1F]/25" />
              <span className="relative grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white shadow-md">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3 className={`${display.className} relative mt-7 text-2xl font-semibold tracking-tight text-[#101D5C] transition-colors group-hover:text-white`}>{title}</h3>
              <p className="relative mt-3 flex-1 text-sm leading-6 text-[#4A5275] transition-colors group-hover:text-white/75">{description}</p>
              <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1F3FA3] transition-colors group-hover:text-[#FFB066]">
                Explore <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* EMPANELMENT (component) */}
      <EmpanelmentSection />

      {/* NEWS & EVENTS (component) */}
      <NewsEventsSection />

      {/* PATIENT INFORMATION */}
      <section className="relative overflow-hidden bg-[#101D5C]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[480px] rounded-full border-[28px] border-[#1F3FA3]/50" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-[30%] size-64 rounded-full bg-[#F57C1F]/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8">
          <Heading light title="Prepare for a visit at your own pace." description="Review the available information before contacting the institution. If a detail is missing, use the contact page to ask directly." />
          <div className="grid gap-3 sm:grid-cols-2">
            {patientLinks.map(([label, href]) => (
              <Link key={href} href={href} className="group flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 backdrop-blur transition hover:border-[#F57C1F] hover:bg-[#F57C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <span className="text-base font-semibold text-white">{label}</span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-[#FFB066] transition group-hover:bg-white group-hover:text-[#D9580A]">
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* RESEARCH & EDUCATION */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className={`relative flex flex-col gap-8 overflow-hidden border border-[#F57C1F]/25 bg-[#FFEEDD] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between ${leaf}`}>
          <FlaskConical aria-hidden="true" className="absolute -right-6 -top-6 size-44 text-[#F57C1F]/15" strokeWidth={1} />
          <div className="relative max-w-xl">
            <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl`}>Learning and research resources.</h2>
            <p className="mt-3 text-sm leading-6 text-[#4A5275]">Explore published research and educational information when available.</p>
          </div>
          <div className="relative flex flex-wrap gap-3">
            {/* <Link href="/research" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#101D5C] px-5 text-sm font-semibold text-white transition hover:bg-[#1F3FA3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]">
              Research <ArrowRight size={14} />
            </Link> */}
            <Link href="/education" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#101D5C] px-5 text-sm font-semibold text-[#101D5C] transition hover:bg-[#101D5C] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]">
              Education <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="grid gap-6 rounded-[2rem] border border-[#F57C1F]/25 bg-white p-7 shadow-[0_20px_60px_rgba(245,124,31,0.12)] sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className={`${display.className} text-3xl font-semibold tracking-tight sm:text-4xl`}>Need help finding the right information?</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#4A5275]">Reach out to the institution for contact details, directions, or information that is not listed here.</p>
            {siteConfig.address && (
              <p className="mt-5 inline-flex items-start gap-2 text-sm font-medium">
                <MapPin size={17} className="mt-0.5 shrink-0 text-[#F57C1F]" />
                {siteConfig.address}
              </p>
            )}
          </div>
          <Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-7 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(245,124,31,0.35)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3]">
            Contact the institution <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
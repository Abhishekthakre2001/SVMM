import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import {
  Activity,
  Ambulance,
  ArrowRight,
  BedDouble,
  Brain,
  Download,
  ExternalLink,
  FileText,
  HeartPulse,
  MapPin,
  Microscope,
  ScanLine,
  Trophy,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import { YoutubeGallery, type VideoItem } from "@/components/website/about/youtube-gallery";
import { ABOUT_SECTIONS } from "@/constants/public-content";
import { siteConfig } from "@/config/site";

/*
  Palette (from the logo)
  saffron #F57C1F   deep saffron #D9580A   petal tint #FFEEDD
  royal   #1F3FA3   navy #101D5C
*/

const display = Fraunces({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name}, its leadership, mission, and institutional information.`,
};

const leaf = "rounded-tl-[2.5rem] rounded-br-[2.5rem] rounded-tr-xl rounded-bl-xl";

/* Put the two PDFs in /public/brochures/ */
const brochures = [
  {
    title: "Hospital brochure",
    file: "SVMMH-BROCHURE.pdf",
    href: "/brochures/SVMMH-BROCHURE.pdf",
  },
  {
    title: "Cardiac care brochure",
    file: "SVMM-BROCHURE-CARDIAC.pdf",
    href: "/brochures/SVMM-BROCHURE-CARDIAC.pdf",
  },
];

/* Replace the ids with the real YouTube video ids (the part after v=). */
const videos: VideoItem[] = [
  { id: "REPLACE_VIDEO_ID_1", title: "Swami Vivekanand Medical Mission: our story" },
  { id: "REPLACE_VIDEO_ID_2", title: "Cardiac care unit" },
  { id: "REPLACE_VIDEO_ID_3", title: "Life at the hospital" },
].filter((v) => !v.id.startsWith("REPLACE_"));

const facts = [
  { value: "1974", label: "Serving patients since" },
  { value: "100", label: "Beds at the Khapri hospital" },
  { value: "3", label: "Operation theatres" },
  { value: "24×7", label: "Pathology, radiology and ambulance" },
];

const facilities = [
  { icon: BedDouble, title: "100-bed hospital", text: "Fully equipped, with ICU and JR services." },
  { icon: Activity, title: "3 operation theatres", text: "Surgical care on the Khapri campus." },
  { icon: HeartPulse, title: "Cardiac care unit", text: "With BiPAP and ventilator support, among the best in central India." },
  { icon: Microscope, title: "Pathology", text: "Available 24 hours, every day." },
  { icon: ScanLine, title: "Radiology", text: "Available 24 hours, every day." },
  { icon: Ambulance, title: "Ambulance services", text: "Available 24 hours, every day." },
];

const vision = [
  { icon: Brain, title: "Neuro surgery" },
  { icon: HeartPulse, title: "Cardiac surgery" },
  { icon: Trophy, title: "National Sports Injury Centre" },
];

export default function AboutPage() {
  return (
    <InnerPage
      eyebrow="About the SVMM"
      title={`Learn about ${siteConfig.name}`}
      description="Read verified information about the institution, its people, and the principles that guide its work."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us" },
      ]}
    >
      <div className="space-y-20 text-[#101D5C] sm:space-y-24">
        {/* Story + journey */}
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className={`border border-[#F57C1F]/25 bg-white p-7 shadow-[0_20px_60px_rgba(245,124,31,0.1)] sm:p-10 ${leaf}`}>
            <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
              Affordable, quality care for those who need it most.
            </h2>
            <p className="mt-6 text-base leading-8 text-[#4A5275]">
              Swami Vivekanand Medical Mission (Hospital), Khapri, Wardha Road,
              Nagpur is a voluntary and charitable organization working in
              health care since 1974, when we started with a make-shift clinic
              within a &ldquo;Gaushala&rdquo; (cow-shed). We have been working
              for the underprivileged section of society, striving to provide
              affordable and quality treatment to all.
            </p>
            <p className="mt-4 text-base leading-8 text-[#4A5275]">
              Today we run a 100-bed, fully equipped hospital at Khapri with 3
              operation theatres, an ICU and JR services. It provides 24×7
              pathology, radiology and ambulance services, along with a
              world-class cardiac care unit with BiPAP and ventilator in
              central India.
            </p>
          </div>

          {/* Journey */}
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] p-8 text-white sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 -z-10 size-72 rounded-full border-[26px] border-[#F57C1F]/25" />
            <h2 className={`${display.className} text-2xl font-semibold tracking-tight`}>Our journey</h2>
            <ol className="relative mt-8 space-y-8 border-l-2 border-dashed border-[#F57C1F]/60 pl-8">
              {[
                { year: "1974", text: "A make-shift clinic inside a cow-shed." },
                { year: "Today", text: "A 100-bed hospital at Khapri, plus a sub-centre at Butibori." },
                { year: "Vision", text: "A 350-bed multi specialty hospital with super specialty wings." },
              ].map((step) => (
                <li key={step.year} className="relative">
                  <span aria-hidden="true" className="absolute -left-[2.6rem] top-1 size-4 rounded-full bg-[#F57C1F] ring-4 ring-[#101D5C]" />
                  <p className={`${display.className} text-2xl font-semibold text-[#FFB066]`}>{step.year}</p>
                  <p className="mt-1 text-sm leading-6 text-white/80">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Facts */}
        <section aria-label="At a glance" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-3xl border border-[#F57C1F]/20 bg-[#FFEEDD] p-6">
              <p className={`${display.className} bg-gradient-to-r from-[#F57C1F] to-[#D9580A] bg-clip-text text-5xl font-semibold text-transparent`}>
                {f.value}
              </p>
              <p className="mt-2 text-sm font-medium text-[#4A5275]">{f.label}</p>
            </div>
          ))}
        </section>

        {/* Facilities */}
        <section>
          <h2 className={`${display.className} max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
            What the Khapri hospital offers today.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map(({ icon: Icon, title, text }) => (
              <div key={title} className={`group flex gap-4 border border-[#F57C1F]/20 bg-white p-6 transition hover:-translate-y-1 hover:border-[#F57C1F]/60 hover:shadow-[0_20px_44px_rgba(16,29,92,0.1)] ${leaf}`}>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white shadow-md">
                  <Icon size={22} strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#4A5275]">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Vision + sub-centre */}
        <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#D9580A] via-[#F57C1F] to-[#FF9A3D] p-8 text-white sm:p-10">
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1.2px, transparent 0)", backgroundSize: "22px 22px" }} />
            <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
              Our vision: a 350-bed multi specialty hospital.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/90">
              We aim to grow the Khapri hospital with super specialty wings in:
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-3">
              {vision.map(({ icon: Icon, title }) => (
                <li key={title} className="flex items-center gap-3 rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <Icon size={22} className="shrink-0" />
                  <span className="text-sm font-semibold leading-5">{title}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`flex flex-col justify-between border border-[#F57C1F]/25 bg-white p-8 ${leaf}`}>
            <div>
              <span className="grid size-12 place-items-center rounded-full bg-[#FFEEDD] text-[#D9580A]">
                <MapPin size={22} />
              </span>
              <h2 className={`${display.className} mt-5 text-2xl font-semibold tracking-tight`}>Sub-centre at Butibori</h2>
              <p className="mt-2 text-sm leading-6 text-[#4A5275]">
                A hospital sub-centre with all general specialties.
              </p>
            </div>
          </div>
        </section>

        {/* Brochures */}
        <section className="rounded-[2rem] border border-[#F57C1F]/25 bg-[#FFEEDD] p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
                Download our brochures.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#4A5275]">
                Read about our services and cardiac care at your own pace.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {brochures.map((b, i) => (
                <div
                  key={b.href}
                  className={`flex flex-col gap-4 p-5 ${
                    i === 0
                      ? "bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] text-white"
                      : "border border-[#F57C1F]/30 bg-white"
                  } rounded-3xl`}
                >
                  <div className="flex items-start gap-3">
                    <FileText size={26} className={i === 0 ? "text-[#FFB066]" : "text-[#F57C1F]"} />
                    <div className="min-w-0">
                      <p className="text-base font-semibold">{b.title}</p>
                      <p className={`mt-0.5 break-all text-xs ${i === 0 ? "text-white/65" : "text-[#4A5275]"}`}>{b.file}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={b.href}
                      download
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(245,124,31,0.35)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3]"
                    >
                      <Download size={16} /> Download
                    </a>
                    <a
                      href={b.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${b.title} in a new tab`}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] ${
                        i === 0
                          ? "border-white/40 text-white hover:bg-white/10"
                          : "border-[#1F3FA3] text-[#1F3FA3] hover:bg-[#1F3FA3] hover:text-white"
                      }`}
                    >
                      View <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Videos */}
        {videos.length > 0 && (
          <section>
            <h2 className={`${display.className} max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl`}>
              See our work on video.
            </h2>
            <div className="mt-10">
              <YoutubeGallery videos={videos} />
            </div>
          </section>
        )}

        {/* More pages */}
        <section aria-label="About pages">
          <h2 className={`${display.className} text-3xl font-semibold tracking-tight`}>More about us</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(ABOUT_SECTIONS).map(([slug, section]) => (
              <Link
                key={slug}
                href={``}
                className={`group border border-[#F57C1F]/20 bg-white p-6 transition hover:-translate-y-1 hover:border-transparent hover:bg-[#101D5C] hover:shadow-[0_24px_50px_rgba(16,29,92,0.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] ${leaf}`}
              >
                <h3 className="text-lg font-semibold transition-colors group-hover:text-white">{section.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#4A5275] transition-colors group-hover:text-white/75">{section.description}</p>
                {/* <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1F3FA3] transition-colors group-hover:text-[#FFB066]">
                  Read more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span> */}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </InnerPage>
  );
}

"use client";

import {
  Activity,
  Ambulance,
  BedDouble,
  Building2,
  CalendarHeart,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  Microscope,
  ScanLine,
  Stethoscope,
  Users,
  Waves,
} from "lucide-react";

import { Fraunces } from "next/font/google";
import { InnerPage } from "@/components/website/sections/inner-page";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const keyFeatures = [
  {
    icon: BedDouble,
    title: "50-Bedded Main Hospital",
    text: "A 50-bedded hospital equipped with three operation theatres, including a Laminar Flow OT.",
  },
  {
    icon: Building2,
    title: "20-Bedded Koradi Hospital",
    text: "A 20-bedded hospital at Koradi with two operation theatres to extend healthcare access.",
  },
  {
    icon: ScanLine,
    title: "Advanced Diagnostic Facilities",
    text: "In-house X-ray, Ultrasound, Color Doppler and CT Scan facilities for accurate diagnosis.",
  },
  {
    icon: Microscope,
    title: "Advanced Pathology Services",
    text: "In-house pathology laboratory and advanced diagnostic testing facilities.",
  },
  {
    icon: Stethoscope,
    title: "Full-Time Specialist Doctors",
    text: "Consultants in Gynecology, Medicine, Pediatrics, Surgery, Eye Care and Orthopedics, supported by medical officers.",
  },
  {
    icon: HeartPulse,
    title: "Dialysis Unit",
    text: "Dedicated dialysis services to support patients requiring renal care.",
  },
  {
    icon: Activity,
    title: "Advanced Surgical Care",
    text: "Specialized joint replacement surgeries and minimally invasive surgical procedures.",
  },
  {
    icon: Ambulance,
    title: "24×7 Emergency Services",
    text: "Round-the-clock emergency services supported by life-saving equipment and ambulances.",
  },
  {
    icon: Waves,
    title: "Physiotherapy Unit",
    text: "Dedicated physiotherapy services to support rehabilitation and patient recovery.",
  },
  {
    icon: GraduationCap,
    title: "Recognized RANM Nursing School",
    text: "A recognized nursing school contributing to nursing education and healthcare training.",
  },
  {
    icon: Users,
    title: "Mobile Healthcare Services",
    text: "Mobile healthcare services covering 40 villages with preventive and curative healthcare.",
  },
  {
    icon: Building2,
    title: "Butibori Day Care Subcenter",
    text: "A day care subcenter extending accessible healthcare services to the Butibori community.",
  },
  {
    icon: CalendarHeart,
    title: "Regular Health Check-up Camps",
    text: "Organizing regular health check-up camps to promote preventive healthcare and early diagnosis.",
  },
  {
    icon: HeartPulse,
    title: "Rural Community Healthcare",
    text: "Serving approximately 1.5 lakh rural people across the Nagpur to Butibori region.",
  },
  {
    icon: ClipboardList,
    title: "Supporting Hospital Facilities",
    text: "Integrated patient support facilities including pharmacy, mess and ambulance services.",
  },
];

export function KeyFeatures() {
  return (

     <InnerPage
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "About Us", href: "/about" },
            { label: "Key Features" },
          ]}
        >

       
    <section
      aria-label="Hospital key features"
      className=""
    >
      <div className="text-[#101D5C]">

        {/* Section Heading */}
        <div className="mb-10 text-left">

          <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
            <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
            Our Healthcare Capabilities
          </span>

          <h2
            className={`${display.className} mt-5 text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl lg:text-5xl`}
          >
            Our Key Features
          </h2>

          <p className=" mt-4 text-sm leading-7 text-[#626B87] sm:text-base">
            Comprehensive healthcare facilities, advanced
            medical technology and dedicated professionals
            working together to provide quality healthcare
            to urban and rural communities.
          </p>

        </div>

        {/* Hospital Highlights */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

          {[
            { value: "50 + 20", label: "Hospital Beds" },
            { value: "5", label: "Operation Theatres" },
            { value: "40", label: "Villages Covered" },
            { value: "1.5 Lakh", label: "Rural Population Served" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-4 text-center sm:p-5"
            >
              <p className="text-xl font-bold text-[#D9580A] sm:text-2xl">
                {item.value}
              </p>

              <p className="mt-2 text-xs text-[#626B87] sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}

        </div>

        {/* Features Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {keyFeatures.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-[#E9EAF0] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F57C1F]/40 hover:shadow-[0_12px_35px_rgba(16,29,92,0.08)] sm:p-6"
              >

                {/* Icon and Number */}
                <div className="mb-5 flex items-center justify-between">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3E7] text-[#D9580A] transition-all duration-300 group-hover:bg-[#F57C1F] group-hover:text-white">
                    <Icon
                      size={23}
                      strokeWidth={1.8}
                    />
                  </div>

                  <span className="text-sm font-bold text-[#E8E9EF]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                </div>

                {/* Feature Content */}
                <h3 className="text-base font-bold text-[#101D5C] transition-colors group-hover:text-[#D9580A]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#626B87]">
                  {feature.text}
                </p>

                {/* Bottom Accent */}
                <div className="mt-5 h-1 w-10 rounded-full bg-[#F57C1F] transition-all duration-300 group-hover:w-16" />

              </div>
            );
          })}

        </div>

        {/* Bottom Description */}
        <div className="mt-10 rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-6 text-center sm:p-8">

          <h3
            className={`${display.className} text-2xl font-semibold text-[#101D5C] sm:text-3xl`}
          >
            Healthcare Beyond Hospital Walls
          </h3>

          <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-[#626B87]">
            Through our hospitals, mobile healthcare services,
            village outreach programmes and regular health camps,
            we remain committed to delivering accessible,
            affordable and quality healthcare to communities
            across the Nagpur–Butibori region.
          </p>

        </div>

      </div>
    </section>
     </InnerPage>
  );
}

export default KeyFeatures;

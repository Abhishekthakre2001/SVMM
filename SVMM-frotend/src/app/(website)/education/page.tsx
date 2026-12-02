
"use client";

import Image from "next/image";
import {
  BookOpen,
  GraduationCap,
  HeartHandshake,
  Home,
  IndianRupee,
  Users,
  UserCheck,
  Award,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import { Fraunces } from "next/font/google";
import { InnerPage } from "@/components/website/sections/inner-page";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const nursingFeatures = [
  {
    icon: Award,
    title: "Recognized by MNC",
    text: "A recognized nursing school committed to quality nursing education and professional development.",
  },
  {
    icon: Home,
    title: "Homely Environment",
    text: "A friendly, safe and supportive environment where students feel at home while learning.",
  },
  {
    icon: BookOpen,
    title: "Well-Equipped Library",
    text: "Access to learning resources, reference books and study materials to support academic growth.",
  },
  {
    icon: UserCheck,
    title: "Experienced Staff",
    text: "Learn from experienced teaching staff dedicated to guiding and mentoring future nurses.",
  },
  {
    icon: GraduationCap,
    title: "12th Pass Eligibility",
    text: "Students who have successfully completed their 12th standard are eligible to apply.",
  },
  {
    icon: Users,
    title: "20 Admissions Per Year",
    text: "A limited annual intake of 20 students allows focused learning and individual attention.",
  },
  {
    icon: HeartHandshake,
    title: "Preference for Rural Girls",
    text: "Rural girl students are preferably considered for admission, encouraging opportunities in nursing education.",
  },
  {
    icon: IndianRupee,
    title: "Study Loan Available",
    text: "Study loan facilities are available to help eligible students pursue their nursing education.",
  },
];

const highlights = [
  { value: "20", label: "Admissions Per Year" },
  { value: "12th", label: "Minimum Education Eligibility" },
  { value: "MNC", label: "Recognition" },
];

export default function NursingSchool() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Education" },
      ]}
    >
      <main className="text-[#101D5C]">

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-[#FFFAF5]">

          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">

            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
                <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
                Nursing Education
              </span>

              <h1
                className={`${display.className} mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl`}
              >
                Shaping the Future of
                <span className="text-[#D9580A]"> Nursing Care</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#626B87] sm:text-base">
                Our Nursing School is committed to nurturing compassionate,
                skilled and dedicated nursing professionals. With experienced
                staff, a supportive learning environment and essential
                educational facilities, we encourage students to build
                meaningful careers in healthcare.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#admission"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9580A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#B94708]"
                >
                  Admission Information
                  <ArrowRight size={17} />
                </a>

                <a
                  href="#facilities"
                  className="inline-flex items-center gap-2 rounded-full border border-[#101D5C]/15 px-6 py-3 text-sm font-semibold text-[#101D5C] transition hover:bg-white"
                >
                  Explore Facilities
                </a>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative h-[280px] overflow-hidden rounded-2xl sm:h-[380px]">
              <Image
                src="/images/nursing-school/nursing-students.jpg"
                alt="Nursing students learning healthcare skills"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101D5C]/50 to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-white/95 p-4 backdrop-blur-sm">
                <p className="text-sm font-bold text-[#101D5C]">
                  Learn with Care. Serve with Compassion.
                </p>
                <p className="mt-1 text-xs text-[#626B87]">
                  Building the next generation of nursing professionals.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Highlights */}
        <section className="py-12 sm:py-16">

          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
              At a Glance
            </span>

            <h2
              className={`${display.className} mt-3 text-3xl font-semibold sm:text-4xl`}
            >
              Nursing School Highlights
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-6 text-center"
              >
                <p className="text-3xl font-bold text-[#D9580A]">
                  {item.value}
                </p>
                <p className="mt-2 text-sm text-[#626B87]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

        </section>

        {/* Features */}
        <section id="facilities" className="py-10">

          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
              <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
              Why Choose Us
            </span>

            <h2
              className={`${display.className} mt-5 text-3xl font-semibold sm:text-4xl lg:text-5xl`}
            >
              Our Key Features
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#626B87] sm:text-base">
              We provide a supportive educational environment and
              opportunities for aspiring nursing students to grow,
              learn and contribute to society.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {nursingFeatures.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#E9EAF0] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F57C1F]/40 hover:shadow-[0_12px_35px_rgba(16,29,92,0.08)] sm:p-6"
                >

                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3E7] text-[#D9580A] transition-all duration-300 group-hover:bg-[#F57C1F] group-hover:text-white">
                      <Icon size={23} strokeWidth={1.8} />
                    </div>

                    <span className="text-sm font-bold text-[#E8E9EF]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#101D5C] transition-colors group-hover:text-[#D9580A]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#626B87]">
                    {feature.text}
                  </p>

                  <div className="mt-5 h-1 w-10 rounded-full bg-[#F57C1F] transition-all duration-300 group-hover:w-16" />

                </div>
              );
            })}

          </div>
        </section>

        {/* Library and Learning Environment */}
        <section className="py-12 sm:py-16">

          <div className="grid items-center gap-8 lg:grid-cols-2">

            {/* Second Image */}
            <div className="relative h-[280px] overflow-hidden rounded-3xl sm:h-[400px]">
              <Image
                src="/images/nursing-school/nursing-library.jpg"
                alt="Nursing school library and learning resources"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
                Learning Environment
              </span>

              <h2
                className={`${display.className} mt-4 text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                A Supportive Space to Learn and Grow
              </h2>

              <p className="mt-5 text-sm leading-7 text-[#626B87] sm:text-base">
                We believe that quality nursing education goes beyond
                textbooks. Our focus is on creating a homely and
                encouraging atmosphere where students can develop
                knowledge, confidence and a caring attitude towards
                patients.
              </p>

              <ul className="mt-6 space-y-4">
                {[
                  "Experienced and supportive teaching staff",
                  "Library and educational resources",
                  "Friendly and homely learning environment",
                  "Encouragement for rural girl students",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-[#626B87]"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-[#D9580A]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </section>

        {/* Admission Section */}
        <section
          id="admission"
          className="overflow-hidden rounded-3xl bg-[#101D5C] px-6 py-10 text-white sm:px-10 sm:py-14"
        >

          <div className="mx-auto max-w-3xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#FFD2A8]">
              <GraduationCap size={16} />
              Admissions
            </span>

            <h2
              className={`${display.className} mt-5 text-3xl font-semibold sm:text-4xl lg:text-5xl`}
            >
              Begin Your Nursing Journey
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/75 sm:text-base">
              Take the first step towards a rewarding career in
              healthcare. We welcome aspiring students who wish
              to learn, care and make a difference.
            </p>

            <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD2A8]">
                  Eligibility
                </p>
                <p className="mt-2 text-lg font-bold">
                  12th Pass
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Applicants who have completed their 12th standard.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD2A8]">
                  Annual Intake
                </p>
                <p className="mt-2 text-lg font-bold">
                  20 Students
                </p>
                <p className="mt-1 text-sm text-white/70">
                  20 admissions per academic year.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD2A8]">
                  Admission Preference
                </p>
                <p className="mt-2 text-lg font-bold">
                  Rural Girls
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Rural girl students are preferably considered.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD2A8]">
                  Financial Assistance
                </p>
                <p className="mt-2 text-lg font-bold">
                  Study Loan Available
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Study loan facility available for eligible students.
                </p>
              </div>

            </div>

            <p className="mt-8 text-sm text-white/70">
              For admission enquiries, please contact the hospital
              or nursing school administration.
            </p>

          </div>
        </section>

      </main>
    </InnerPage>

  );
}

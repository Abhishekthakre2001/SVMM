
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Baby,
  BedDouble,
  HeartPulse,
  Leaf,
  Megaphone,
  Microscope,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Fraunces } from "next/font/google";
import { InnerPage } from "@/components/website/sections/inner-page";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
});

const stats = [
  {
    value: "19.14",
    unit: "per 1000",
    label: "Prevalence of pediatric heart diseases",
  },
  {
    value: "58%",
    unit: "of patients",
    label: "Diagnosed between 0–5 years of age",
  },
];

const situation = [
  {
    icon: Baby,
    title: "Pediatric Heart Care",
    text: "Many children are born with minor or major heart defects and need immediate medical attention. However, lack of awareness, resources and access to medical facilities can affect timely diagnosis, treatment and prevention.",
  },
  {
    icon: HeartPulse,
    title: "Adult Heart Care",
    text: "Changing lifestyles and environmental factors are contributing to rising heart-related diseases among urban and rural adults. Patients from lower and middle-income groups often cannot afford treatments like angioplasty and bypass surgery.",
  },
];

const approach = [
  {
    icon: Megaphone,
    title: "Spreading Awareness",
    text: "SVMM has launched initiatives to spread awareness about heart disease risk factors through presentations, exhibitions and other suitable awareness programmes.",
  },
  {
    icon: Users,
    title: "Free Diagnostic Camps",
    text: "Free diagnostic camps are organized for rural and urban populations with limited resources, facilitating early screening, detection of risk factors and appropriate treatment recommendations.",
  },
  {
    icon: Stethoscope,
    title: "Advanced Care",
    text: "SVMM facilitates further evaluation, advanced care and treatment for individuals identified with symptoms, helping them access appropriate medical support.",
  },
];

const facilityGroups: {
  icon: LucideIcon;
  title: string;
  items: string[];
}[] = [
  {
    icon: HeartPulse,
    title: "Interventional & Surgical Care",
    items: [
      "Cath-lab for Angiography & Angioplasty",
      "Modular Cardiac Operation Theatre (Adult & Pediatric)",
    ],
  },
  {
    icon: BedDouble,
    title: "Recovery & Critical Care",
    items: [
      "Adult Recovery Unit",
      "Pediatric Recovery Unit",
      "Intensive Cardiac Care Unit (ICCU)",
    ],
  },
  {
    icon: Microscope,
    title: "OPD & Diagnostic Facilities",
    items: [
      "End-to-end OPD Services",
      "ECHO and TMT investigations",
      "Dietician and Diabetologist services",
      "Blood investigations and pathology",
      "Radiology backup facilities",
      "Planned investigations for diagnosed BP and diabetic patients",
    ],
  },
  {
    icon: Leaf,
    title: "Prevention & Wellbeing",
    items: [
      "Physiotherapy and Preventive Cardiology",
      "Diet and Diabetic Care Unit",
      "Yoga and Meditation",
      "Heart Health Awareness Campaigns",
    ],
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10 text-left">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
        <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
        {eyebrow}
      </span>

      <h2
        className={`${display.className} mt-5 text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl lg:text-5xl`}
      >
        {title}
      </h2>

      {description && (
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#626B87] sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

export default function HeartCenterPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Heart Center" },
      ]}
    >
      <section
        aria-label="Heart Center"
        className="text-[#101D5C]"
      >
        {/* Introduction */}
        <div className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
            <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
            Specialized Healthcare Services
          </span>

          <h1
            className={`${display.className} mt-5 text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl lg:text-5xl`}
          >
            Heart Center
            <span className="block text-[#D9580A]">
              Advanced Cardiac Care for Everyone
            </span>
          </h1>

          <p className="mt-5 max-w-4xl text-sm leading-7 text-[#626B87] sm:text-base">
            In times when rising healthcare costs often become unaffordable
            for economically weaker sections, SVMM is working to facilitate
            better heart-related non-critical and critical treatments for
            deserving rural and urban populations, including pediatric and
            adult patients from Nagpur district and central India.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(16,29,92,0.08)]"
            >
              <p className="text-3xl font-bold text-[#D9580A] sm:text-4xl">
                {stat.value}
                <span className="ml-2 text-sm font-semibold text-[#F57C1F]">
                  {stat.unit}
                </span>
              </p>

              <p className="mt-3 text-sm leading-6 text-[#626B87]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Heart Care Situation */}
        <div className="mb-12">
          <SectionHeading
            eyebrow="Understanding the Need"
            title="Why Heart Care Needs Attention"
            description="Heart diseases affect both children and adults. Early awareness, timely diagnosis and access to affordable treatment play an important role in improving healthcare outcomes."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {situation.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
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
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#626B87]">
                    {item.text}
                  </p>

                  <div className="mt-5 h-1 w-10 rounded-full bg-[#F57C1F] transition-all duration-300 group-hover:w-16" />
                </article>
              );
            })}
          </div>
        </div>

        {/* Our Approach */}
        <div className="mb-12">
          <SectionHeading
            eyebrow="Our Commitment"
            title="Our Approach Towards Better Heart Health"
            description="SVMM follows a multi-pronged approach to make cardiac healthcare more accessible through awareness, early diagnosis and advanced treatment."
          />

          <div className="grid gap-4 md:grid-cols-3">
            {approach.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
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

                  <h3 className="text-base font-bold text-[#101D5C] group-hover:text-[#D9580A]">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#626B87]">
                    {item.text}
                  </p>

                  <div className="mt-5 h-1 w-10 rounded-full bg-[#F57C1F] transition-all duration-300 group-hover:w-16" />
                </article>
              );
            })}
          </div>
        </div>

        {/* Heart Center Facilities */}
        <div id="facilities" className="mb-12 scroll-mt-24">
          <SectionHeading
            eyebrow="Our Healthcare Infrastructure"
            title="Heart Center Facilities"
            description="The Heart Center aims to provide comprehensive cardiac healthcare, covering diagnosis, treatment, monitoring and management of cardiology conditions. Treatment plans are designed based on individual health requirements and financial conditions."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {facilityGroups.map((group, index) => {
              const Icon = group.icon;

              return (
                <article
                  key={group.title}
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
                    {group.title}
                  </h3>

                  <ul className="mt-4 space-y-3">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-[#626B87]"
                      >
                        <Activity
                          size={17}
                          className="mt-1 shrink-0 text-[#F57C1F]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 h-1 w-10 rounded-full bg-[#F57C1F] transition-all duration-300 group-hover:w-16" />
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-6 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E2] text-[#D9580A]">
            <HeartPulse size={28} strokeWidth={1.8} />
          </div>

          <h2
            className={`${display.className} text-2xl font-semibold text-[#101D5C] sm:text-3xl`}
          >
            Better Heart Health, Better Lives
          </h2>

          <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-[#626B87]">
            Through cardiac awareness programmes, free diagnostic camps
            and advanced treatment facilities, SVMM remains committed
            to making quality heart healthcare accessible to deserving
            communities across Nagpur district and central India.
          </p>

          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F57C1F] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#D9580A] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9580A]"
          >
            Contact Us
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </InnerPage>
  );
}

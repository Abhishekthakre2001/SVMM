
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
import {
    YoutubeGallery,
    type VideoItem,
} from "@/components/website/about/youtube-gallery";
import { ABOUT_SECTIONS } from "@/constants/public-content";
import { siteConfig } from "@/config/site";

const display = Fraunces({
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "About",
    description: `About ${siteConfig.name}, its leadership, mission, and institutional information.`,
};

const leaf =
    "rounded-tl-[2.5rem] rounded-br-[2.5rem] rounded-tr-xl rounded-bl-xl";

/* Brochures */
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

/* YouTube videos */
const videos: VideoItem[] = [
    {
        id: "REPLACE_VIDEO_ID_1",
        title: "Swami Vivekanand Medical Mission: our story",
    },
    {
        id: "REPLACE_VIDEO_ID_2",
        title: "Cardiac care unit",
    },
    {
        id: "REPLACE_VIDEO_ID_3",
        title: "Life at the hospital",
    },
].filter((v) => !v.id.startsWith("REPLACE_"));

/* Hospital facts */
const facts = [
    { value: "1974", label: "Serving patients since" },
    { value: "100", label: "Beds at the Khapri hospital" },
    { value: "3", label: "Operation theatres" },
    { value: "24×7", label: "Pathology, radiology and ambulance" },
];

/* Current facilities */
const facilities = [
    {
        icon: BedDouble,
        title: "100-bed hospital",
        text: "Fully equipped, with ICU and JR services.",
    },
    {
        icon: Activity,
        title: "3 operation theatres",
        text: "Surgical care on the Khapri campus.",
    },
    {
        icon: HeartPulse,
        title: "Cardiac care unit",
        text: "With BiPAP and ventilator support, among the best in central India.",
    },
    {
        icon: Microscope,
        title: "Pathology",
        text: "Available 24 hours, every day.",
    },
    {
        icon: ScanLine,
        title: "Radiology",
        text: "Available 24 hours, every day.",
    },
    {
        icon: Ambulance,
        title: "Ambulance services",
        text: "Available 24 hours, every day.",
    },
];

/* Future vision */
const vision = [
    { icon: Brain, title: "Neuro surgery" },
    { icon: HeartPulse, title: "Cardiac surgery" },
    { icon: Trophy, title: "National Sports Injury Centre" },
];

/* Hospital establishment and development history */
const hospitalHistory = [
    {
        year: "1974",
        title: "OPD",
        info: "Outpatient Department services started.",
    },
    {
        year: "1974",
        title: "Eye Department",
        info: "Eye care services introduced.",
    },
    {
        year: "1974",
        title: "X-Ray",
        info: "X-ray diagnostic services introduced.",
    },
    {
        year: "1981",
        title: "Normal Delivery",
        info: "Normal delivery services started.",
    },
    {
        year: "1992",
        title: "Medicine Department",
        info: "Dedicated medicine department established.",
    },
    {
        year: "1996",
        title: "GYN/OBS Building",
        info: "Dedicated Gynecology and Obstetrics building.",
    },
    {
        year: "1996",
        title: "Ultrasound",
        info: "Ultrasound diagnostic facility introduced.",
    },
    {
        year: "1996",
        title: "Pediatrics",
        info: "Pediatric services introduced.",
    },
    {
        year: "2000",
        title: "Outreach Services",
        info: "Healthcare services extended to communities.",
    },
    {
        year: "2001",
        title: "Ophthalmology Surgeries",
        info: "Eye surgery services introduced.",
    },
    {
        year: "2004",
        title: "Pathology",
        info: "Pathology laboratory services established.",
    },
    {
        year: "2004",
        title: "Pharmacy",
        info: "Pharmacy services established.",
    },
    {
        year: "2005",
        title: "Nursing School",
        info: "Nursing education and training introduced.",
    },
    {
        year: "2008",
        title: "Dental",
        info: "Dental care services introduced.",
    },
    {
        year: "2010",
        title: "Surgery",
        info: "Surgical services introduced.",
    },
    {
        year: "2010",
        title: "Orthopedics",
        info: "Orthopedic care services introduced.",
    },
    {
        year: "2013",
        title: "NICU",
        info: "Neonatal Intensive Care Unit established.",
    },
    {
        year: "2013",
        title: "ICU",
        info: "Intensive Care Unit established.",
    },
    {
        year: "2014",
        title: "ECHO",
        info: "Echocardiography facility introduced.",
    },
    {
        year: "2014",
        title: "Dialysis",
        info: "Dialysis services introduced.",
    },
    {
        year: "2014",
        title: "Joint Replacement",
        info: "Joint replacement services introduced.",
    },
    {
        year: "2014",
        title: "Spine Surgery",
        info: "Specialized spine surgery services introduced.",
    },
    {
        year: "2014",
        title: "Butibori Day Care Subcenter",
        info: "Day care healthcare services established at Butibori.",
    },
    {
        year: "2015",
        title: "Digital X-Ray",
        info: "Digital X-ray technology introduced.",
    },
    {
        year: "2015",
        title: "Hormone Assay",
        info: "Hormone assay testing facility introduced.",
    },
    {
        year: "2015",
        title: "Fully Automatic Biochemistry Analysis Machine",
        info: "Fully automatic biochemistry analysis machine installed.",
    },
    {
        year: "2015",
        title: "Portable Auto-Refractor",
        info: "Portable auto-refractor installed.",
    },
    {
        year: "2015",
        title: "Anesthesia Work Station",
        info: "Anesthesia workstation installed.",
    },
    {
        year: "2016",
        title: "Laparoscopy",
        info: "Laparoscopic surgery facility introduced.",
    },
    {
        year: "2016",
        title: "Upgradation of Operation Theatre",
        info: "Operation Theatre infrastructure upgraded.",
    },
    {
        year: "2016",
        title: "Upgradation of OPD, Pathology & Pharmacy",
        info: "OPD, Pathology and Pharmacy facilities upgraded.",
    },
    {
        year: "2016",
        title: "New Cautery",
        info: "New cautery equipment introduced.",
    },
    {
        year: "2016",
        title: "Koradi 20-Bedded Hospital",
        info: "20-bedded hospital established at Koradi.",
    },
    {
        year: "2016",
        title: "Cataract Surgeries",
        info: "Around 400 cataract surgeries performed.",
    },
    {
        year: "2016",
        title: "Pediatric Squint Corrections",
        info: "Around 110 pediatric squint corrections performed in collaboration with SAKSHAM NGO.",
    },
    {
        year: "2016",
        title: "Pediatric Surgery Camp",
        info: "Around 70 pediatric surgeries performed for children from economically challenged categories.",
    },
    {
        year: "2017",
        title: "Renovated OPD & IPD",
        info: "Outpatient and inpatient departments renovated.",
    },
    {
        year: "2017",
        title: "Multislice CT Scan",
        info: "Multislice CT scan diagnostic facility introduced.",
    },
    {
        year: "2017",
        title: "TMT",
        info: "Treadmill Test facility introduced.",
    },
    {
        year: "2017",
        title: "HMS",
        info: "Hospital Management System introduced.",
    },
    {
        year: "2017",
        title: "EPABX",
        info: "Electronic Private Automatic Branch Exchange system introduced.",
    },
    {
        year: "2019",
        title: "Hysteroscopy",
        info: "Hysteroscopy facility introduced.",
    },
    {
        year: "2019",
        title: "D-10 Hemoglobin",
        info: "D-10 Hemoglobin testing facility introduced.",
    },
];


export default function Achivements() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Achievements" },
      ]}
    >
      <div className="text-[#101D5C]">
        <section aria-label="Hospital establishment history">
          {/* Section heading */}
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFEEDD] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
              <span className="h-2 w-2 rounded-full bg-[#F57C1F]" />
              Our Growth & Development
            </span>

            <h1
              className={`${display.className} mt-5 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl lg:text-5xl`}
            >
              Our Journey of Achievements
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#626B87] sm:text-base">
              From our beginning in 1974 to the growth of specialized
              healthcare services, explore the milestones that have
              shaped Swami Vivekanand Medical Mission Hospital.
            </p>
          </div>

          {/* Milestone summary */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-4 sm:p-5">
              <p className="text-2xl font-bold text-[#D9580A]">1974</p>
              <p className="mt-1 text-xs text-[#626B87] sm:text-sm">
                Our Beginning
              </p>
            </div>

            <div className="rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-4 sm:p-5">
              <p className="text-2xl font-bold text-[#D9580A]">2019</p>
              <p className="mt-1 text-xs text-[#626B87] sm:text-sm">
                Latest Listed Milestone
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-[#F57C1F]/15 bg-[#FFFAF5] p-4 sm:col-span-1 sm:p-5">
              <p className="text-2xl font-bold text-[#D9580A]">
                {hospitalHistory.length}
              </p>
              <p className="mt-1 text-xs text-[#626B87] sm:text-sm">
                Recorded Milestones
              </p>
            </div>
          </div>

          {/* History table */}
          <div className="overflow-hidden rounded-2xl border border-[#E9EAF0] bg-white shadow-[0_12px_35px_rgba(16,29,92,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E8E0] bg-[#FFFAF5] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-bold text-[#101D5C] sm:text-lg">
                  Establishment History
                </h2>
                <p className="mt-1 text-xs text-[#7A8198]">
                  Important developments through the years
                </p>
              </div>

              <span className="rounded-full bg-[#FFEEDD] px-3 py-1.5 text-xs font-bold text-[#D9580A]">
                {hospitalHistory.length} Milestones
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#101D5C] text-white">
                    <th className="w-20 px-5 py-4 text-xs font-semibold uppercase tracking-wider">
                      No.
                    </th>
                    <th className="w-36 px-5 py-4 text-xs font-semibold uppercase tracking-wider">
                      Year
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider">
                      Department / Achievement
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {hospitalHistory.map((item, index) => (
                    <tr
                      key={`${item.year}-${item.title}`}
                      className={`border-b border-[#F0F1F5] transition-colors hover:bg-[#FFF5EA] ${
                        index % 2 === 0 ? "bg-white" : "bg-[#FAFBFD]"
                      }`}
                    >
                      <td className="px-5 py-4 text-sm text-[#9299AB]">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-[#FFEEDD] px-3 py-1.5 text-sm font-bold text-[#D9580A]">
                          {item.year}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#101D5C]">
                        {item.title}
                      </td>

                      <td className="px-5 py-4 text-sm leading-6 text-[#626B87]">
                        {item.info}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#F0E8E0] bg-[#FFFAF5] px-5 py-3">
              <p className="text-xs text-[#7A8198]">
                A journey of dedication, service and continuous healthcare
                development since 1974.
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-[#9299AB]">
            Scroll horizontally to view all table columns on smaller screens.
          </p>
        </section>
      </div>
    </InnerPage>
  );
}


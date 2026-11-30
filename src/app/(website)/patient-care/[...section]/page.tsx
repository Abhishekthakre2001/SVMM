
import type { Metadata } from "next";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Ambulance,
  HeartPulse,
  ArrowRight,
  Clock,
  Navigation,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "Plan Your Visit | Swami Vivekanand Medical Mission",
  description:
    "Find hospital address, contact numbers, emergency contacts and directions to Swami Vivekanand Medical Mission, Nagpur.",
};

const contacts = [
  {
    title: "Hospital Reception",
    number: "7262042046",
    href: "tel:7262042046",
    icon: Phone,
  },
  {
    title: "ICU Contact",
    number: "8888803130",
    href: "tel:8888803130",
    icon: HeartPulse,
  },
  {
    title: "Cardiac Care",
    number: "7030936443",
    href: "tel:7030936443",
    icon: HeartPulse,
  },
  {
    title: "Ambulance Service",
    number: "9359532940",
    href: "tel:9359532940",
    icon: Ambulance,
  },
];

export default function PlanYourVisitPage() {
  return (
    <InnerPage
      eyebrow="Patients & Caregivers"
      title="Plan Your Visit"
      description="Everything you need to know before visiting Swami Vivekanand Medical Mission Hospital, Nagpur."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Patient Care", href: "/patient-care" },
        { label: "Plan Your Visit" },
      ]}
    >
   
<div className="bg-[#FFFCF8] text-[#101D5C]">
  <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">

    {/* Page Heading */}
    <div className="mb-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#F57C1F]/30 bg-white px-4 py-2 text-sm font-medium text-[#D9580A] shadow-sm">
        <MapPin size={16} />
        Patients & Caregivers
      </span>

      <h2 className="mt-6 font-[Fraunces] text-3xl font-semibold md:text-4xl">
        Plan Your Visit
      </h2>

      <p className="mt-4 max-w-2xl text-base leading-7 text-[#4A5275]">
        Find our hospital location, contact information and directions
        to plan your visit with ease.
      </p>
    </div>

    {/* Address Card */}
    <div className="rounded-3xl border border-[#F57C1F]/20 bg-white p-6 shadow-[0_15px_40px_rgba(245,124,31,0.08)] md:p-8">
      <div className="flex items-center gap-4">
        <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white">
          <MapPin size={23} />
        </span>
        <div>
          <h3 className="font-[Fraunces] text-xl font-semibold">
            Hospital Address
          </h3>
          <p className="text-sm text-[#4A5275]">
            Visit Swami Vivekanand Medical Mission
          </p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-7 text-[#4A5275]">
        Arogya Seva Kendra, Wardha Road,
        Parsodi (Khapri), Nagpur - 441108,
        Maharashtra, India.
      </p>

      <a
        href="https://www.google.com/maps/dir/?api=1&destination=Swami+Vivekanand+Medical+Mission+Khapri+Nagpur"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-7 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(245,124,31,0.30)] transition hover:-translate-y-0.5"
      >
        <Navigation size={17} />
        Get Directions
        <ArrowRight size={15} />
      </a>
    </div>

    {/* Contact Cards */}
    <div className="mt-12">
      <h3 className="font-[Fraunces] text-2xl font-semibold">
        Contact Information
      </h3>
      <p className="mt-2 text-sm text-[#4A5275]">
        Get in touch with our hospital team.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {contacts.map(({ title, number, href, icon: Icon }) => (
          <a
            key={title}
            href={href}
            className="group rounded-2xl border border-[#F57C1F]/20 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#F57C1F] hover:shadow-[0_15px_35px_rgba(245,124,31,0.13)]"
          >
            <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#F57C1F] to-[#D9580A] text-white shadow-md">
              <Icon size={21} />
            </span>

            <h4 className="mt-5 font-[Fraunces] text-lg font-semibold text-[#101D5C]">
              {title}
            </h4>

            <p className="mt-2 text-sm font-semibold text-[#1F3FA3]">
              {number}
            </p>

            <p className="mt-3 text-xs font-semibold text-[#D9580A]">
              Click to call →
            </p>
          </a>
        ))}
      </div>
    </div>

    {/* Google Map */}
    <div className="mt-12">
      <h3 className="font-[Fraunces] text-2xl font-semibold">
        Find Us on Map
      </h3>
      <p className="mt-2 text-sm text-[#4A5275]">
        Find our hospital location using Google Maps.
      </p>

      <div className="mt-6 overflow-hidden rounded-3xl border border-[#F57C1F]/25 bg-white p-2 shadow-[0_15px_40px_rgba(16,29,92,0.08)]">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3932.2265824815004!2d79.04870827525707!3d21.043240880609233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd4be68ce1b6d99%3A0x60c7aebb4b7c327!2sSwami%20Vivekanand%20Medical%20Mission!5e1!3m2!1sen!2sin!4v1796020961159!5m2!1sen!2sin"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="Swami Vivekanand Medical Mission Location"
          className="w-full rounded-2xl"
        />
      </div>
    </div>

  </section>
</div>

    </InnerPage>
  );
}

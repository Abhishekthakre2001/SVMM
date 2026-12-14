
"use client";

import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Send,
  HeartPulse,
  Ambulance,
  Building2,
  MessageSquare,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import { submitContact, ContactApiError } from "@/services/contact-api";

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError("");
    setSubmitted(false);
    try {
      await submitContact(formData);
      setSubmitted(true);
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      setFormError(
        error instanceof ContactApiError
          ? error.message
          : "Unable to submit your message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (

    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        // { label: "About Us", href: "/about" },
        { label: "Contact Us" },
      ]}
    >
      <section className="bg-gray-50 p-4">
        <div className="mx-auto px-5">

          {/* Heading */}
          <div className="mb-12 text-left">
            <span className="inline-block rounded-full bg-[#D9580A]/10 px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-[#D9580A]">
              Get In Touch
            </span>

            <h2 className="mt-4 font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
              Contact Us
            </h2>

            <p className="mx-auto mt-3 text-gray-600">
              We are here to help you. Contact Swami Vivekanand Medical
              Mission Hospital for appointments, medical assistance
              or general enquiries.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-5">

            {/* Hospital Details */}
            <div className="space-y-5 lg:col-span-2">

              {/* Address Card */}
              <div className="rounded-2xl bg-[#101D5C] p-7 text-white shadow-lg">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#F57C1F]">
                  <Building2 size={25} />
                </div>

                <h3 className="mb-4 font-[Fraunces] text-2xl font-bold">
                  Hospital Details
                </h3>

                <h4 className="mb-3 text-lg font-semibold">
                  Swami Vivekanand Medical Mission
                </h4>

                <div className="flex gap-3 text-sm leading-7 text-white/80">
                  <MapPin
                    size={20}
                    className="mt-1 shrink-0 text-[#F57C1F]"
                  />
                  <p>
                    Khapri, Wardha Road, Nagpur,
                    <br />
                    District: Nagpur – 441108
                    <br />
                    Maharashtra, India
                  </p>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Swami+Vivekanand+Medical+Mission+Hospital+Khapri+Nagpur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D9580A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#F57C1F]"
                >
                  Get Directions
                  <MapPin size={17} />
                </a>
              </div>

              {/* Contact Numbers */}
              <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
                <h3 className="mb-6 font-[Fraunces] text-xl font-bold text-[#101D5C]">
                  Contact Numbers
                </h3>

                <div className="space-y-5">

                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D9580A]/10 text-[#D9580A]">
                      <Phone size={19} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">
                        Reception
                      </p>
                      <a
                        href="tel:7262042046"
                        className="mt-1 block font-bold text-[#101D5C] hover:text-[#D9580A]"
                      >
                        7262042046
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <HeartPulse size={19} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">
                        ICU
                      </p>
                      <a
                        href="tel:8888803130"
                        className="mt-1 block font-bold text-[#101D5C] hover:text-[#D9580A]"
                      >
                        88888 03130
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#D9580A]">
                      <HeartPulse size={19} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">
                        Cardiac
                      </p>
                      <a
                        href="tel:7030936443"
                        className="mt-1 block font-bold text-[#101D5C] hover:text-[#D9580A]"
                      >
                        7030936443
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                      <Ambulance size={19} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">
                        Ambulance
                      </p>
                      <a
                        href="tel:9359532940"
                        className="mt-1 block font-bold text-[#101D5C] hover:text-[#D9580A]"
                      >
                        9359532940
                      </a>
                    </div>
                  </div>

                </div>

                <div className="mt-6 border-t border-gray-100 pt-5">
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#101D5C]/5 text-[#101D5C]">
                      <Mail size={19} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-500">
                        Email Address
                      </p>
                      <a
                        href="mailto:svmmkhapri@gmail.com"
                        className="break-all text-sm font-bold text-[#101D5C] hover:text-[#D9580A]"
                      >
                        svmmkhapri@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9 lg:col-span-3">
              <div className="mb-7">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9580A]/10 text-[#D9580A]">
                  <MessageSquare size={24} />
                </span>

                <h3 className="font-[Fraunces] text-2xl font-bold text-[#101D5C]">
                  Send Us an Enquiry
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Fill out the form below and we will be happy to
                  assist you.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    minLength={2}
                    maxLength={120}
                    pattern="[A-Za-z ]+"
                    title="Only alphabets and spaces are allowed"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-[#D9580A]/10"
                  />
                </div>

                {/* Email and Phone */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                      maxLength={254}
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-[#D9580A]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      maxLength={10}
                      minLength={10}
                      pattern="[0-9]{10}"

                      title="Enter a valid phone number."
                      required
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-[#D9580A]/10"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your enquiry here..."
                    rows={5}
                    minLength={10}
                    maxLength={5000}
                    required
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-[#D9580A]/10"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#D9580A] px-7 py-4 text-sm font-bold text-white shadow-md transition hover:bg-[#101D5C] sm:w-auto"
                >
                  {isSubmitting ? "Sending..." : "Send Enquiry"}
                  <Send size={17} />
                </button>

                <p className="text-xs text-gray-400">
                  * Required fields
                </p>
                {submitted && (
                  <p role="status" className="text-sm font-medium text-green-700">
                    Thank you! Your enquiry has been submitted successfully.
                  </p>
                )}
                {formError && (
                  <p role="alert" className="text-sm font-medium text-red-700">
                    {formError}
                  </p>
                )}
              </form>
            </div>
          </div>

        </div>
      </section>
    </InnerPage>

  );
}

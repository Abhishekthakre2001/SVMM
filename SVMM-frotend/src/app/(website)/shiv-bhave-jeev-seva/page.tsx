
"use client";

import { useState } from "react";
import {
  HeartHandshake,
  Globe2,
  GraduationCap,
  Send,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import {
  submitJivBhaveJeevanSeva,
  JivBhaveJeevanSevaApiError,
} from "@/services/jiv-bhave-jeevan-seva-api";

export default function ShivBhaveJeevSeva() {
  const initialFormData = {
    name: "",
    email: "",
    contact: "",
    city: "",
    country: "",
    comment: "",
  };

  const [formData, setFormData] = useState(initialFormData);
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

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setIsSubmitting(true);
    setFormError("");
    setSubmitted(false);

    try {
      await submitJivBhaveJeevanSeva({
        fullname: formData.name,
        email: formData.email,
        contact: formData.contact,
        city: formData.city,
        country: formData.country,
        comment: formData.comment,
      });

      setSubmitted(true);
      setFormData(initialFormData);
    } catch (error) {
      setFormError(
        error instanceof JivBhaveJeevanSevaApiError
          ? error.message
          : "Unable to submit your registration. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Shiv Bhave Jeev Seva" },
      ]}
    >
      <section>
        <div className="mx-auto">

          <div className="mb-12 text-left">
            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-5xl">
              Shiv Bhave Jeev Seva
            </h1>

            <p className="mt-3 text-sm font-medium tracking-wide text-[#D9580A]">
              Connecting Global Healthcare Expertise with India
            </p>
          </div>

          <div className="grid items-start gap-10 md:grid-cols-2">

            <div>
              <h2 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Be a Part of This Initiative
              </h2>

              <p className="mt-5 text-sm leading-8 text-slate-600 md:text-base">
                Shiv Bhave Jeev Seva is an innovative initiative that provides
                a platform for professionals of Indian origin working in the
                healthcare industry abroad to contribute towards improving
                healthcare delivery in India.
              </p>

              <p className="mt-4 text-sm leading-8 text-slate-600 md:text-base">
                The initiative brings together both Medical Tourism and
                Medical Training Tourism, creating opportunities for
                knowledge-sharing, skill development and collaboration.
              </p>

              <p className="mt-4 text-sm leading-8 text-slate-600 md:text-base">
                Swami Vivekanand Medical Mission Hospital will serve as a
                platform for exchanging knowledge, information and skills
                between Indian and international faculty. We aim to organise
                workshops, courses and conferences to achieve this goal.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4 rounded-xl bg-orange-50 p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#D9580A]">
                    <Globe2 size={23} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#101D5C]">
                      Medical Tourism
                    </h3>
                    <p className="text-sm text-slate-600">
                      Building global healthcare connections.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#101D5C]">
                    <GraduationCap size={23} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#101D5C]">
                      Medical Training Tourism
                    </h3>
                    <p className="text-sm text-slate-600">
                      Sharing expertise through training and education.
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-7 rounded-lg border-l-4 border-[#F57C1F] bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                SVMM is a registered charitable trust and does not receive
                any government funding.
              </p>
            </div>

            {/* Registration Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg md:p-8">

              <h2 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Register Your Interest
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Please share your details. Our team will contact you to
                discuss how you can contribute.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    minLength={2}
                    maxLength={120}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={254}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email"
                      className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Contact Number *
                    </label>
                    <input
                      type="tel"
                      name="contact"
                      required
                      maxLength={32}
                      value={formData.contact}
                      onChange={handleChange}
                      placeholder="Enter contact number"
                      className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      maxLength={120}
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      required
                      maxLength={120}
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Enter country"
                      className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Comment *
                  </label>
                  <textarea
                    name="comment"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={5000}
                    value={formData.comment}
                    onChange={handleChange}
                    placeholder="Tell us how you would like to contribute..."
                    className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#101D5C] px-6 py-3.5 font-semibold text-white transition hover:bg-[#D9580A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Submitting..." : "Send Registration"}
                  <Send size={17} />
                </button>

                <p className="text-xs text-gray-400">
                  * Required fields
                </p>

                {submitted && (
                  <p role="status" className="text-sm font-medium text-green-700">
                    Thank you! Your registration has been submitted successfully.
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

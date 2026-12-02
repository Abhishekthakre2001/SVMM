
"use client";

import { useState } from "react";
import {
    HeartHandshake,
    Globe2,
    GraduationCap,
    Send,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export default function ShivBhaveJeevSeva() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        contact: "",
        city: "",
        country: "",
        comment: "",
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        console.log("Shiv Bhave Jeev Seva Registration:", formData);

        alert("Thank you! Your interest has been submitted.");

        setFormData({
            name: "",
            email: "",
            contact: "",
            city: "",
            country: "",
            comment: "",
        });
    };

    return (

        <InnerPage
            breadcrumbs={[
                { label: "Home", href: "/" },
                { label: "Shiv Bhave Jeev Seva" },
            ]}
        >
            <section className="">
                <div className="mx-auto">
                    {/* Page Heading */}
                    <div className="mb-12 text-left">
                        {/* <div className="mx-auto mb-4 flex h-14 w-14 items-left justify-left rounded-full bg-orange-50 text-[#D9580A]">
                            <HeartHandshake size={30} />
                        </div> */}

                        <h1 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-5xl">
                            Shiv Bhave Jeev Seva
                        </h1>

                        <p className="mt-3 text-sm font-medium tracking-wide text-[#D9580A]">
                            Connecting Global Healthcare Expertise with India
                        </p>
                    </div>

                    <div className="grid items-start gap-10 md:grid-cols-2">
                        {/* About Section */}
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

                            {/* Highlights */}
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
                                {/* Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>

                                {/* Email & Contact */}
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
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
                                            value={formData.contact}
                                            onChange={handleChange}
                                            placeholder="Enter contact number"
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                                        />
                                    </div>
                                </div>

                                {/* City & Country */}
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            required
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
                                            value={formData.country}
                                            onChange={handleChange}
                                            placeholder="Enter country"
                                            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                                        />
                                    </div>
                                </div>

                                {/* Comment */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Comment
                                    </label>
                                    <textarea
                                        name="comment"
                                        rows={4}
                                        value={formData.comment}
                                        onChange={handleChange}
                                        placeholder="Tell us how you would like to contribute..."
                                        className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D9580A] focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#101D5C] px-6 py-3.5 font-semibold text-white transition hover:bg-[#D9580A]"
                                >
                                    Send Registration
                                    <Send size={17} />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

        </InnerPage>

    );
}


"use client";

import { useState } from "react";
import {
  Heart,
  HandHeart,
  Copy,
  Check,
  ShieldCheck,
  Building2,
  Landmark,
  ArrowRight,
  Gift,
  Users,
  HeartPulse,
  Globe,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

const bankAccounts = [
  {
    title: "Domestic Donations",
    subtitle: "For donations within India",
    icon: Landmark,
    accountName: "Swami Vivekanand Medical Mission",
    accountNumber: "872910110007891",
    bank: "Bank Of India, Khapri Branch",
    ifsc: "BKID0008729",
  },
  {
    title: "FCRA Account",
    subtitle: "For eligible foreign contributions",
    icon: Globe,
    accountName: "Swami Vivekanand Medical Mission",
    accountNumber: "40178763198",
    bank: "State Bank of India, New Delhi Main Branch",
    ifsc: "SBIN0000691",
  },
];

const impactItems = [
  {
    icon: HeartPulse,
    title: "Affordable Healthcare",
    description:
      "Help provide quality medical care to weaker sections of society without compromising on service.",
  },
  {
    icon: Users,
    title: "Support the Underserved",
    description:
      "Your contribution can make a meaningful difference in the lives of poor and underprivileged communities.",
  },
  {
    icon: HandHeart,
    title: "A Noble Cause",
    description:
      "Stand with SVMM in its mission of serving people with compassion, dignity and care.",
  },
];

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${value}`}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-[#D9580A] transition hover:bg-orange-100"
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function Donate() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Education" },
      ]}
    >
      <main className="bg-white text-slate-700">


        {/* ABOUT DONATION */}
        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
                Be a Part of the Change
              </p>

              <h2 className="font-[Fraunces] text-3xl font-semibold leading-tight text-[#101D5C] md:text-4xl">
                Your Support Can Bring Hope and Healing
              </h2>

              <p className="mt-6 leading-8 text-slate-600">
                Swami Vivekanand Medical Mission has been providing affordable
                healthcare facilities to the weaker sections of society for
                over four decades. Quality of service is never compromised to
                make healthcare affordable.
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                To sustain this mission and make quality treatment accessible,
                we seek support from generous donors like you. Your valuable
                contribution can bring meaningful change to the lives of poor
                and underprivileged people.
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                Please extend your support and participate in this noble cause.
                Together, we can continue serving humanity with compassion.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-orange-50 p-8 md:p-10">
              <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-orange-100/70" />
              <div className="relative">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#D9580A] text-white">
                  <Heart size={30} />
                </div>

                <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                  Every Contribution Matters
                </h3>

                <p className="mt-4 leading-7 text-slate-600">
                  A donation is more than financial support. It is an act of
                  kindness that helps someone access medical care, treatment
                  and a chance at a healthier life.
                </p>

                <div className="mt-7 flex items-center gap-3 border-t border-orange-200 pt-6">
                  <ShieldCheck className="shrink-0 text-[#D9580A]" size={26} />
                  <p className="text-sm font-medium leading-6 text-[#101D5C]">
                    Donations are stated to be exempt under Section 80G of the
                    Income Tax Act, 1961.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* IMPACT */}
        <section className="bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="mb-12 text-center">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
                Why Your Donation Matters
              </p>
              <h2 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
                Together, We Can Make a Difference
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {impactItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-50 text-[#D9580A]">
                      <Icon size={29} />
                    </div>

                    <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                      {item.title}
                    </h3>

                    <p className="mt-3 leading-7 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RECOGNITION */}
        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-orange-100 bg-orange-50 p-7 md:p-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9580A] text-white">
                <ShieldCheck size={26} />
              </div>
              <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Section 80G Tax Exemption
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                Donations are stated to be exempt under Section 80G of the
                Income Tax Act, 1961. Please check the applicable eligibility
                and documentation requirements before claiming a deduction.
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-7 md:p-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#101D5C] text-white">
                <Gift size={26} />
              </div>
              <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Centre for Excellence in CSR
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                SVMM has shared that the hospital was adjudged “Centre for
                Excellence in CSR” by the Tata Institute of Social Sciences.
              </p>
            </div>
          </div>
        </section>

        {/* BANK DETAILS */}
        <section
          id="donation-details"
          className="bg-[#101D5C] py-16 md:py-20"
        >
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-300">
                Make Your Contribution
              </p>

              <h2 className="font-[Fraunces] text-3xl font-semibold text-white md:text-4xl">
                Bank Account Details
              </h2>

              <p className="mt-4 leading-7 text-blue-100">
                You can support the mission by transferring your contribution
                directly to the following bank accounts.
              </p>
            </div>

            <div className="grid gap-7 lg:grid-cols-2">
              {bankAccounts.map((account) => {
                const Icon = account.icon;

                return (
                  <div
                    key={account.title}
                    className="overflow-hidden rounded-2xl bg-white shadow-xl"
                  >
                    <div className="flex items-center gap-4 bg-orange-50 p-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9580A] text-white">
                        <Icon size={25} />
                      </div>

                      <div>
                        <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                          {account.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {account.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-5 p-6 md:p-7">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Account Name
                        </p>
                        <p className="mt-1 font-semibold text-[#101D5C]">
                          {account.accountName}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="min-w-0">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Account Number
                          </p>
                          <p className="mt-1 break-all font-semibold tracking-wide text-[#101D5C]">
                            {account.accountNumber}
                          </p>
                        </div>
                        <CopyButton value={account.accountNumber} />
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Bank & Branch
                        </p>
                        <p className="mt-1 font-semibold leading-6 text-[#101D5C]">
                          {account.bank}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            IFSC Code
                          </p>
                          <p className="mt-1 font-semibold tracking-wider text-[#101D5C]">
                            {account.ifsc}
                          </p>
                        </div>
                        <CopyButton value={account.ifsc} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-xl border border-white/15 bg-white/10 p-5">
              <Building2
                className="mt-1 shrink-0 text-orange-300"
                size={23}
              />
              <p className="text-sm leading-7 text-blue-100">
                <strong className="text-white">
                  Important:
                </strong>{" "}
                The FCRA account is intended only for eligible foreign
                contributions in accordance with applicable FCRA requirements.
                Please confirm eligibility and account details with SVMM before
                transferring funds.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-6 py-16 text-center md:py-20">
          <div className="mx-auto max-w-3xl">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#D9580A]">
              <HandHeart size={30} />
            </div>

            <h2 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
              Be the Reason Someone Gets Care
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              SVMM is a registered charitable trust and, as stated by the
              organisation, does not receive government funding. Your support
              helps sustain its mission of providing affordable healthcare
              to those who need it most.
            </p>

            <a
              href="/contact"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#D9580A] px-7 py-3.5 font-semibold text-white transition hover:bg-orange-700"
            >
              Contact Us
              <ArrowRight size={18} />
            </a>

            <p className="mt-6 font-[Fraunces] text-lg italic text-[#101D5C]">
              “Serve Poor as God”
            </p>
          </div>
        </section>
      </main>
    </InnerPage>

  );
}

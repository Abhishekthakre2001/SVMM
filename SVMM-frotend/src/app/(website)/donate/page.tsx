
"use client";

import { useEffect, useRef, useState } from "react";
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
  X,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import {
  createDonationOrder,
  listDonationDistricts,
  listDonationStates,
  verifyDonationPayment,
  type DonationLocation,
} from "@/services/donation-api";

type CheckoutSuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type CheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: CheckoutSuccess) => void;
  modal: { ondismiss: () => void };
};

type RazorpayCheckout = {
  new (options: CheckoutOptions): {
    open: () => void;
    close: () => void;
    on: (event: "payment.failed", callback: () => void) => void;
  };
};

declare global {
  interface Window {
    Razorpay?: RazorpayCheckout;
  }
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    const script = existing ?? document.createElement("script");
    const onLoad = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      if (window.Razorpay) resolve();
      else reject(new Error("Razorpay checkout did not load."));
    };
    const onError = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      reject(new Error("Unable to load Razorpay checkout. Please try again."));
    };
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    if (!existing) {
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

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
  const orderIdempotencyKey = useRef<string | null>(null);
  const [donationFormOpen, setDonationFormOpen] = useState(false);
  const [donationSubmitting, setDonationSubmitting] = useState(false);
  const [donationError, setDonationError] = useState("");
  const [donationSuccess, setDonationSuccess] = useState("");
  const [donationStates, setDonationStates] = useState<DonationLocation[]>([]);
  const [donationDistricts, setDonationDistricts] = useState<DonationLocation[]>([]);
  const [selectedStateId, setSelectedStateId] = useState("");
  const [statesLoading, setStatesLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    if (!donationFormOpen) return;
    let active = true;
    listDonationStates()
      .then((states) => {
        if (active) setDonationStates(states);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setLocationError(
          cause instanceof Error ? cause.message : "Unable to load Indian states.",
        );
      })
      .finally(() => {
        if (active) setStatesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [donationFormOpen]);

  useEffect(() => {
    if (!donationFormOpen || !selectedStateId) {
      return;
    }
    let active = true;
    listDonationDistricts(selectedStateId)
      .then((districts) => {
        if (active) setDonationDistricts(districts);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setLocationError(
          cause instanceof Error ? cause.message : "Unable to load districts.",
        );
      })
      .finally(() => {
        if (active) setDistrictsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [donationFormOpen, selectedStateId]);

  const handleDonationSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const values = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      mobile: String(formData.get("mobile") ?? "").trim(),
      pan: String(formData.get("pan") ?? "").trim().toUpperCase(),
      dateOfBirth: String(formData.get("dateOfBirth") ?? ""),
      stateId: String(formData.get("stateId") ?? ""),
      districtId: String(formData.get("districtId") ?? ""),
      street: String(formData.get("street") ?? "").trim(),
      pinCode: String(formData.get("pinCode") ?? "").trim(),
      purpose: String(formData.get("purpose") ?? "").trim(),
      amount: Number(formData.get("amount")),
    };

    setDonationSubmitting(true);
    setDonationError("");
    setDonationSuccess("");
    try {
      await loadRazorpayCheckout();
      const Razorpay = window.Razorpay;
      if (!Razorpay) {
        throw new Error("Razorpay checkout is unavailable. Please try again.");
      }

      orderIdempotencyKey.current ??= crypto.randomUUID();
      const order = await createDonationOrder(values, orderIdempotencyKey.current);
      orderIdempotencyKey.current = null;
      const checkout: InstanceType<RazorpayCheckout> = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Swami Vivekanand Medical Mission",
        description: values.purpose,
        order_id: order.orderId,
        prefill: {
          name: values.name,
          email: values.email,
          contact: values.mobile,
        },
        theme: { color: "#D9580A" },
        handler: (response) => {
          void verifyDonationPayment({
            donationId: order.donationId,
            ...response,
          })
            .then(() => {
              orderIdempotencyKey.current = null;
              setDonationSuccess(
                "Thank you for your donation. Your payment has been confirmed.",
              );
              setDonationFormOpen(false);
              form.reset();
            })
            .catch((cause: unknown) => {
              setDonationError(
                cause instanceof Error
                  ? cause.message
                  : "Payment was received but could not be confirmed. Please contact SVMM.",
              );
            })
            .finally(() => setDonationSubmitting(false));
        },
        modal: {
          ondismiss: () => {
            orderIdempotencyKey.current = null;
            setDonationSubmitting(false);
          },
        },
      });
      checkout.on("payment.failed", () => {
        orderIdempotencyKey.current = null;
        setDonationError("Payment could not be completed. Please try again.");
        setDonationSubmitting(false);
      });
      checkout.open();
    } catch (cause) {
      if (
        cause instanceof Error
        && "status" in cause
        && typeof cause.status === "number"
        && cause.status >= 400
        && cause.status < 500
      ) {
        orderIdempotencyKey.current = null;
      }
      setDonationError(
        cause instanceof Error
          ? cause.message
          : "Unable to start your donation. Please try again.",
      );
      setDonationSubmitting(false);
    }
  };

  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Donate" },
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

            <button
              type="button"
              onClick={() => {
                setDonationError("");
                setLocationError("");
                setStatesLoading(true);
                setDistrictsLoading(false);
                setDonationStates([]);
                setDonationDistricts([]);
                setSelectedStateId("");
                setDonationFormOpen(true);
              }}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#D9580A] px-7 py-3.5 font-semibold text-white transition hover:bg-orange-700"
            >
              Donate Online
              <ArrowRight size={18} />
            </button>
            {donationSuccess && (
              <p role="status" className="mt-5 text-sm font-medium text-green-700">
                {donationSuccess}
              </p>
            )}

            <p className="mt-6 font-[Fraunces] text-lg italic text-[#101D5C]">
              “Serve Poor as God”
            </p>
          </div>
        </section>
        {donationFormOpen && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !donationSubmitting) {
                setDonationFormOpen(false);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="donation-form-title"
              className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D9580A]">
                    Secure online donation
                  </p>
                  <h2
                    id="donation-form-title"
                    className="mt-2 font-[Fraunces] text-2xl font-semibold text-[#101D5C]"
                  >
                    Donor details
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close donation form"
                  disabled={donationSubmitting}
                  onClick={() => setDonationFormOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleDonationSubmit} className="space-y-4">
                <input type="hidden" name="countryId" value="1" />
                <label className="block text-sm font-medium text-slate-700">
                  Donor name
                  <input
                    required
                    name="name"
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Email
                    <input
                      required
                      type="email"
                      name="email"
                      maxLength={254}
                      autoComplete="email"
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    Mobile number
                    <input
                      required
                      type="tel"
                      name="mobile"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      autoComplete="tel-national"
                      title="Enter a valid 10-digit Indian mobile number"
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                    />
                  </label>
                </div>
                <label className="block text-sm font-medium text-slate-700">
                  PAN
                  <input
                    required
                    name="pan"
                    minLength={10}
                    maxLength={10}
                    pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]"
                    title="Enter a valid 10-character PAN"
                    autoCapitalize="characters"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 uppercase outline-none focus:border-[#D9580A]"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Date of birth
                  <input
                    required
                    type="date"
                    name="dateOfBirth"
                    autoComplete="bday"
                    max={new Date().toISOString().slice(0, 10)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-700">
                    State
                    <select
                      required
                      name="stateId"
                      value={selectedStateId}
                      disabled={statesLoading || donationStates.length === 0}
                      onChange={(event) => {
                        setSelectedStateId(event.target.value);
                        setDonationDistricts([]);
                        setDistrictsLoading(Boolean(event.target.value));
                        setLocationError("");
                      }}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-[#D9580A] disabled:bg-slate-100"
                    >
                      <option value="">
                        {statesLoading ? "Loading states..." : "Select state"}
                      </option>
                      {donationStates.map((state) => (
                        <option key={state.id} value={state.id}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    District
                    <select
                      required
                      name="districtId"
                      disabled={!selectedStateId || districtsLoading || donationDistricts.length === 0}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-[#D9580A] disabled:bg-slate-100"
                    >
                      <option value="">
                        {districtsLoading ? "Loading districts..." : "Select district"}
                      </option>
                      {donationDistricts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {locationError && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {locationError}
                  </p>
                )}
                <label className="block text-sm font-medium text-slate-700">
                  Street address
                  <input
                    required
                    name="street"
                    minLength={2}
                    maxLength={255}
                    autoComplete="street-address"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  PIN code
                  <input
                    required
                    name="pinCode"
                    inputMode="numeric"
                    pattern="[1-9][0-9]{5}"
                    maxLength={6}
                    autoComplete="postal-code"
                    title="Enter a valid 6-digit Indian PIN code"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Donation purpose
                  <input
                    required
                    name="purpose"
                    minLength={3}
                    maxLength={250}
                    placeholder="For example, patient care or general support"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Donation amount (INR)
                  <input
                    required
                    type="number"
                    name="amount"
                    min="1"
                    max="10000000"
                    step="1"
                    inputMode="numeric"
                    placeholder="Enter amount in rupees"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#D9580A]"
                  />
                </label>
                {donationError && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {donationError}
                  </p>
                )}
                <p className="text-xs leading-5 text-slate-500">
                  Your PAN is collected for donation records and is shown masked in the admin panel.
                </p>
                <button
                  type="submit"
                  disabled={donationSubmitting || statesLoading || districtsLoading}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#D9580A] px-5 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {donationSubmitting ? "Connecting to Razorpay..." : "Continue to secure payment"}
                  <ArrowRight size={18} />
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </InnerPage>

  );
}

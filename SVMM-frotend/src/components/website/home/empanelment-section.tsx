import Link from "next/link";
import { Fraunces } from "next/font/google";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { empanelments, type Empanelment } from "../../../constants/home-content";
import { EmpanelmentCarousel } from "./empanelment-carousel";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

/* Shown only while running `next dev`, so you can preview the design. */
const devSamples: Empanelment[] = [
    { name: "Sample scheme name", category: "Government scheme" },
    { name: "Sample insurer name", category: "Insurance" },
    { name: "Sample organisation", category: "Corporate" },
    { name: "Sample scheme name 2", category: "Government scheme" },
];

/* src/components/website/home/empanelment-section.tsx */
export function EmpanelmentSection() {
    const items =
        empanelments.length > 0
            ? empanelments
            : process.env.NODE_ENV === "development"
                ? devSamples
                : [];
    if (items.length === 0) return null;

    return (
        <section className="relative isolate overflow-hidden border-y border-[#F57C1F]/20 bg-[#FFEEDD]">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 opacity-[0.35]"
                style={{
                    backgroundImage: "radial-gradient(circle at 1px 1px, #F57C1F 1px, transparent 0)",
                    backgroundSize: "24px 24px",
                }}
            />
            <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8">
                {/* Left: carousel */}
                <div className="order-2 pr-3 lg:order-1">
                    <EmpanelmentCarousel items={items} />
                </div>

                {/* Right: content */}
                <div className="order-1 lg:order-2">
                    <h2 className={`${display.className} text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl lg:text-[2.75rem]`}>
                        Our empanelments.
                    </h2>
                    <p className="mt-5 max-w-xl text-base leading-7 text-[#4A5275]">
                        The schemes, insurers and organisations we are empanelled with.
                        Please confirm your coverage with the hospital before admission.
                    </p>

                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                        {items.map((item) => (
                            <li key={item.name} className="flex items-start gap-2.5 text-sm font-medium text-[#101D5C]">
                                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#F57C1F]" />
                                {item.name}
                            </li>
                        ))}
                    </ul>

                    <Link
                        href="/contact"
                        className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(245,124,31,0.35)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3]"
                    >
                        Ask about coverage <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
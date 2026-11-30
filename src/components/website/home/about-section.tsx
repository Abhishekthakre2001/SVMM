import Link from "next/link";
import { Fraunces } from "next/font/google";
import { ArrowRight } from "lucide-react";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const leaf = "rounded-tl-[2.75rem] rounded-br-[2.75rem] rounded-tr-xl rounded-bl-xl";

const facts = [
  ["1974", "Serving patients since"],
  ["100", "Hospital beds"],
  ["3", "Operation theatres"],
  ["24×7", "Pathology, radiology & ambulance"],
];

/* src/components/website/home/about-section.tsx */
export function AboutSection() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-[#D9580A]">About us</p>
          <h2 className={`${display.className} mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-[#101D5C] sm:text-4xl`}>
            Affordable, quality care for those who need it most.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#4A5275]">
            Since 1974, Swami Vivekanand Medical Mission has worked as a
            voluntary and charitable organization to make affordable, quality
            healthcare accessible to the underprivileged. Today, its Khapri
            hospital in Nagpur is a 100-bed facility with 3 operation
            theatres, an ICU, JR services, and 24×7 pathology, radiology, and
            ambulance services.
          </p>
          <Link
            href="/about"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#101D5C] px-5 text-sm font-semibold text-white transition hover:bg-[#1F3FA3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]"
          >
            Learn more about us <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {facts.map(([value, label]) => (
            <div key={label} className={`border border-[#F57C1F]/20 bg-white p-5 sm:p-6 ${leaf}`}>
              <p className={`${display.className} bg-gradient-to-r from-[#F57C1F] to-[#D9580A] bg-clip-text text-4xl font-semibold text-transparent sm:text-5xl`}>
                {value}
              </p>
              <p className="mt-2 text-sm font-medium text-[#4A5275]">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
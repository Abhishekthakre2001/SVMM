
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  HeartPulse,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { siteConfig } from "@/config/site";
import { DEFAULT_WEBSITE_MENU } from "@/constants/site-menu";
import { OrganizationLogo } from "@/components/website/layout/organization-logo";

const footerLinks = DEFAULT_WEBSITE_MENU.filter(
  (item) => item.isVisible && item.id !== "home",
).slice(0, 6);

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F]";

function PulseDivider() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <svg
        viewBox="0 0 1200 48"
        preserveAspectRatio="none"
        className="h-8 w-full text-[#F57C1F]/60"
      >
        <path
          d="M0 24H430l20-14 24 28 20-34 26 40 20-20H1200"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="h-2 w-2 shrink-0 rounded-full bg-[#F57C1F] motion-safe:animate-pulse" />
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#F57C1F]/15 bg-white p-4 shadow-sm shadow-[#F57C1F]/5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFEEDD] text-[#F57C1F]">
        <Icon size={17} />
      </span>

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#101D5C]/55">
          {label}
        </p>
        <div className="mt-1 text-sm leading-6 text-[#4A5275]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const hasContact = Boolean(siteConfig.address || siteConfig.phone);

  return (
    <footer className="relative overflow-hidden border-t border-[#F57C1F]/15 bg-[#FFFCF8] text-[#101D5C]">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#F57C1F]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-[#FFEEDD]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 lg:pt-16">

        {/* Help strip */}
        <div className="flex flex-col gap-6 rounded-3xl border border-[#F57C1F]/20 bg-white p-6 shadow-lg shadow-[#F57C1F]/5 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFEEDD] text-[#F57C1F]">
              <HeartPulse size={24} />
            </span>

            <div>
              <h2 className="font-[Fraunces] text-xl font-bold text-[#101D5C] sm:text-2xl">
                Need help finding the right service?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#4A5275]">
                Reach out for patient information, hospital services, and directions.
                We are here to help you.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#F57C1F]/20 transition-all hover:-translate-y-0.5 hover:shadow-lg ${focusRing}`}
            >
              Contact us <ArrowUpRight size={16} />
            </Link>

            {siteConfig.phone && (
              <a
                href={`tel:${siteConfig.phone}`}
                className={`inline-flex items-center gap-2 rounded-full border border-[#F57C1F]/30 bg-white px-5 py-3 text-sm font-semibold text-[#101D5C] transition-colors hover:bg-[#FFEEDD] ${focusRing}`}
              >
                <Phone size={16} className="text-[#F57C1F]" />
                Call now
              </a>
            )}
          </div>
        </div>

        {/* Main columns */}
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr] lg:py-14">

          {/* Organization */}
          <div>
            <div className="inline-flex rounded-full border border-[#F57C1F]/15 bg-white p-3 shadow-sm shadow-[#F57C1F]/5">
              <OrganizationLogo />
            </div>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#4A5275]">
              Providing compassionate healthcare and quality medical services
              through {siteConfig.name}.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <span className="h-1.5 w-8 rounded-full bg-[#F57C1F]" />
              <span className="h-1.5 w-3 rounded-full bg-[#101D5C]/20" />
              <span className="h-1.5 w-2 rounded-full bg-[#101D5C]/10" />
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer">
            <h2 className="font-[Fraunces] text-lg font-bold text-[#101D5C]">
              Explore
            </h2>

            <div className="mt-2 h-1 w-10 rounded-full bg-[#F57C1F]" />

            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
              {footerLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.url}
                    className={`group inline-flex items-center gap-2 rounded text-sm text-[#4A5275] transition-colors hover:text-[#F57C1F] ${focusRing}`}
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F57C1F]/60 transition-all group-hover:scale-125 group-hover:bg-[#F57C1F]" />
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="font-[Fraunces] text-lg font-bold text-[#101D5C]">
              Visit &amp; Contact
            </h2>

            <div className="mt-2 h-1 w-10 rounded-full bg-[#F57C1F]" />

            <div className="mt-5 space-y-3">
              {siteConfig.address && (
                <InfoCard icon={MapPin} label="Address">
                  {siteConfig.address}
                </InfoCard>
              )}

              {siteConfig.phone && (
                <InfoCard icon={Phone} label="Phone">
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className={`rounded font-medium transition-colors hover:text-[#F57C1F] ${focusRing}`}
                  >
                    {siteConfig.phone}
                  </a>
                </InfoCard>
              )}

              {!hasContact && (
                <Link
                  href="/contact"
                  className={`inline-flex items-center gap-2 text-sm font-semibold text-[#F57C1F] transition-colors hover:text-[#D9580A] ${focusRing}`}
                >
                  Contact details and directions
                  <ArrowUpRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* ECG divider */}
        <PulseDivider />

        {/* Bottom bar */}
        {/* <div className="flex flex-col gap-3 py-6 text-xs leading-6 text-[#4A5275]/80 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>

          <p className="max-w-2xl md:text-right">
            For general information, contact the institution directly.
            In an emergency, call your local emergency services.
          </p>
        </div> */}

        {/* Bottom bar */}
        <div >
          <div className="flex flex-col gap-5 py-6 text-xs leading-6 text-[#4A5275]/80">

            {/* Copyright and legal links */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <p>
                © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
              </p>

              <nav
                aria-label="Legal"
                className="flex flex-wrap items-center gap-x-5 gap-y-2"
              >
                <Link
                  href="/privacy-policy"
                  className={`rounded font-medium transition-colors hover:text-[#F57C1F] ${focusRing}`}
                >
                  Privacy Policy
                </Link>

                <span className="h-1 w-1 rounded-full bg-[#F57C1F]/50" />

                <Link
                  href="/terms-condition"
                  className={`rounded font-medium transition-colors hover:text-[#F57C1F] ${focusRing}`}
                >
                  Terms & Conditions
                </Link>
              </nav>
            </div>

            {/* Disclaimer and designer credit */}
            <div className="flex flex-col gap-4 border-t border-[#F57C1F]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl">
                For general information, contact the institution directly.
                In an emergency, call your local emergency services.
              </p>

              <a
                href="https://webbetasolutions.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Designed by Web Beta"
                className={`group inline-flex w-fit items-center gap-2.5 rounded-xl transition-colors hover:text-[#F57C1F] ${focusRing}`}
              >
                {/* Web Beta logo-style mark */}
                <img src="./logos/web-beta.png" alt="Web Beta" className="h-9 w-25" />

                <span className="flex flex-col leading-tight">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#4A5275]/65">
                    Designed by
                  </span>
                  <span className="mt-1 text-sm font-bold text-[#101D5C] transition-colors group-hover:text-[#F57C1F]">
                    Web Beta
                  </span>
                </span>

                <ArrowUpRight
                  size={14}
                  className="ml-0.5 text-[#F57C1F] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}

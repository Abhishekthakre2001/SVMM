import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { DEFAULT_WEBSITE_MENU } from "@/constants/site-menu";
import { OrganizationLogo } from "@/components/website/layout/organization-logo";

const footerLinks = DEFAULT_WEBSITE_MENU.filter(
  (item) => item.isVisible && item.id !== "home",
).slice(0, 6);

export function SiteFooter() {
  return (
    <footer className="bg-secondary-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:px-8 lg:py-16">
        <div>
          <OrganizationLogo inverse />
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
            Patient information, services, and institutional updates from{" "}
            {siteConfig.name}.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
            Explore
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            {footerLinks.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.url}
                  className="inline-flex items-center gap-1 text-sm text-white/70 transition-colors hover:text-white"
                >
                  {item.title}
                  <ArrowUpRight size={12} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
            Contact
          </h2>
          <div className="mt-4 space-y-3 text-sm text-white/70">
            {siteConfig.address && (
              <p className="flex items-start gap-2.5">
                <MapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-primary-light"
                />
                {siteConfig.address}
              </p>
            )}
            {siteConfig.phone && (
              <p className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-primary-light" />
                <a
                  className="hover:text-white"
                  href={`tel:${siteConfig.phone}`}
                >
                  {siteConfig.phone}
                </a>
              </p>
            )}
            {!siteConfig.address && !siteConfig.phone && (
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
              >
                Contact details and directions <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-white/60 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p>For general information, contact the institution directly.</p>
        </div>
      </div>
    </footer>
  );
}

import Image from "next/image";
import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { siteConfig } from "@/config/site";

export function OrganizationLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className="flex min-w-0 items-center gap-3"
    >
      {siteConfig.logoPath ? (
        <Image
          src={siteConfig.logoPath}
          alt={`${siteConfig.name} logo`}
          width={184}
          height={56}
          priority
          className="h-11 w-auto max-w-[190px] object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-sm"
        >
          <HeartPulse size={22} strokeWidth={1.8} />
        </span>
      )}
      {!siteConfig.logoPath && (
        <span className="min-w-0">
          <span
            className={`block max-w-[min(48vw,260px)] truncate text-[14px] font-semibold leading-tight tracking-[-0.02em] sm:text-[15px] ${
              inverse ? "text-white" : "text-foreground"
            }`}
          >
            {siteConfig.name}
          </span>
          <span
            className={`mt-1 block text-[10px] font-medium tracking-[0.04em] leading-tight ${
              inverse ? "text-white/65" : "text-muted"
            }`}
          >
            Healthcare &amp; Research
          </span>
        </span>
      )}
    </Link>
  );
}

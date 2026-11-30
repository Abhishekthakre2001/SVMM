
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export function OrganizationLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className="flex min-w-0 items-center gap-3"
    >
      <Image
        src="/SVMMlogo.jpg"
        alt={`${siteConfig.name} logo`}
        width={150}
        height={150}
        priority
        className="rounded-full w-auto max-w-[220px] object-contain"
      />
    </Link>
  );
}

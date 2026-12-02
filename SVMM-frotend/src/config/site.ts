import type { SiteConfig } from "@/types/site";

export const siteConfig: SiteConfig = {
  name:
    process.env.NEXT_PUBLIC_ORGANIZATION_NAME?.trim() ||
    "Swami Vivekanand Medical Mission",
  shortName:
    process.env.NEXT_PUBLIC_ORGANIZATION_NAME?.trim() ||
    "Healthcare Institution",
  description:
    "Healthcare services, patient information, and institutional resources.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || null,
  emergencyPhone: process.env.NEXT_PUBLIC_EMERGENCY_PHONE || null,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  address: process.env.NEXT_PUBLIC_ORGANIZATION_ADDRESS || null,
  logoPath: process.env.NEXT_PUBLIC_ORGANIZATION_LOGO || null,
};

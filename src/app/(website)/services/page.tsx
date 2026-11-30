import type { Metadata } from "next";
import { DirectoryPage } from "@/components/website/common/directory-page";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Browse institution-published treatment and service information.",
};

export default function ServicesPage() {
  return <DirectoryPage kind="treatments" />;
}

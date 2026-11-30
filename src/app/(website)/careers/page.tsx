import type { Metadata } from "next";
import { DirectoryPage } from "@/components/website/common/directory-page";

export const metadata: Metadata = {
  title: "Careers",
  description: "Career opportunities published by the institution.",
};

export default function CareersPage() {
  return <DirectoryPage kind="careers" />;
}

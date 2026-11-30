import type { Metadata } from "next";
import { DirectoryPage } from "@/components/website/common/directory-page";

export const metadata: Metadata = {
  title: "Doctors",
  description:
    "Browse clinician profiles published by the institution.",
};

export default function DoctorsPage() {
  return <DirectoryPage kind="doctors" />;
}

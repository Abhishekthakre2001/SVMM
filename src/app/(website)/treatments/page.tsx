import type { Metadata } from "next";
import { DirectoryPage } from "@/components/website/common/directory-page";

export const metadata: Metadata = {
  title: "Treatments",
  description:
    "Browse verified treatment information published by the institution.",
};

export default function TreatmentsPage() {
  return <DirectoryPage kind="treatments" />;
}

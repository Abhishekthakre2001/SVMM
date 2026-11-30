import type { Metadata } from "next";
import { DirectoryPage } from "@/components/website/common/directory-page";

export const metadata: Metadata = {
  title: "Facilities",
  description:
    "Find information about facilities and resources at the institution.",
};

export default function FacilitiesPage() {
  return <DirectoryPage kind="facilities" />;
}

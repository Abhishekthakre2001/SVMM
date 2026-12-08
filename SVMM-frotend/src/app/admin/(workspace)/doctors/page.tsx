import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { DoctorManager } from "@/components/admin/doctors/doctor-manager";

export const metadata: Metadata = {
  title: "Doctors",
};

export default function DoctorsAdminPage() {
  return (
    <>
      <PageHeading
        eyebrow="Website content"
        title="Doctors"
        description="Manage doctor profiles and the departments where visitors can find them."
      />
      <DoctorManager />
    </>
  );
}

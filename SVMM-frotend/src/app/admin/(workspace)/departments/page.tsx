import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { DepartmentManager } from "@/components/admin/departments/department-manager";

export const metadata: Metadata = {
  title: "Departments",
};

export default function DepartmentsAdminPage() {
  return (
    <>
      <PageHeading
        eyebrow="Website content"
        title="Departments"
        description="Manage departments and their visibility in the public doctor directory."
      />
      <DepartmentManager />
    </>
  );
}

import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { AdminDataTable } from "@/components/admin/tables/data-table";

export const metadata: Metadata = {
  title: "Users & access",
};

export default function AdminUsersPage() {
  return (
    <>
      <PageHeading
        eyebrow="Administration"
        title="Users & access"
        description="Manage administrator accounts and permissions."
      />
      <AdminDataTable
        columns={[]}
        rows={[]}
        rowKey={() => ""}
        emptyTitle="User access is not configured"
        emptyDescription="Connect an identity provider and authorization model before inviting administrators or granting access to private CMS data."
      />
      <p className="mt-4 text-xs leading-5 text-muted">
        This starter does not authenticate users. Admin routes are not protected
        until an authentication provider and server-side authorization checks
        are implemented.
      </p>
    </>
  );
}

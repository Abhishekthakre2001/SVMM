import type { ReactNode } from "react";
import { AdminAuthGuard } from "@/components/admin/auth/admin-auth-guard";
import { AdminShell } from "@/components/admin/layout/admin-shell";

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <AdminShell>{children}</AdminShell>
    </AdminAuthGuard>
  );
}

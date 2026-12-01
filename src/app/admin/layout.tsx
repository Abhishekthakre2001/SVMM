import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/components/admin/auth/admin-auth-provider";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <div className="min-h-screen bg-background text-foreground">
        {children}
      </div>
    </AdminAuthProvider>
  );
}

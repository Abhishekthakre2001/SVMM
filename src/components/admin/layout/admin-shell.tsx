"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { AdminHeader } from "@/components/admin/header/admin-header";
import { AdminSidebar } from "@/components/admin/sidebar/admin-sidebar";

export function AdminShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar
        isOpen={sidebarOpen}
        onNavigate={() => setSidebarOpen(false)}
      />
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-secondary-dark/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="min-h-screen lg:pl-[272px]">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}

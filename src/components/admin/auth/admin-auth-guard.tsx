"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/shared/button";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status, user, error, restoreSession, logout } = useAdminAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/admin/login");
    }
  }, [router, status]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div
        role="status"
        className="grid min-h-screen place-items-center text-sm text-muted"
      >
        Checking administrator session…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-foreground">
            Could not verify your session
          </h1>
          <p role="alert" className="mt-2 text-sm leading-6 text-muted">
            {error}
          </p>
          <Button className="mt-5" onClick={() => void restoreSession()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    const handleLogout = async () => {
      setLogoutError(null);
      try {
        await logout();
        router.replace("/admin/login");
      } catch {
        setLogoutError(
          "The server could not revoke this session. Check the connection and try again.",
        );
      }
    };

    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-foreground">
            Administrator access required
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            This account is authenticated but does not have the administrator
            role.
          </p>
          {logoutError && (
            <p role="alert" className="mt-3 text-sm text-[#b34d3c]">
              {logoutError}
            </p>
          )}
          <Button className="mt-5" onClick={() => void handleLogout()}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return children;
}

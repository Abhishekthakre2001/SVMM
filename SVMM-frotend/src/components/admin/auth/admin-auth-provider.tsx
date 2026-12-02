"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AuthApiError,
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
  type AuthUser,
} from "@/services/auth-api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface AdminAuthContextValue {
  accessToken: string | null;
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function getRefreshDelay(accessToken: string): number | null {
  try {
    const payloadPart = accessToken.split(".")[1];
    if (!payloadPart) return null;

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    ) as { exp?: unknown };

    if (typeof payload.exp !== "number") return null;
    return Math.max(1000, payload.exp * 1000 - Date.now() - 60_000);
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  const acceptSession = useCallback(
    (session: { accessToken: string; user: AuthUser }) => {
      setAccessToken(session.accessToken);
      setUser(session.user);
      setError(null);
      setStatus("authenticated");
    },
    [],
  );

  const rejectSession = useCallback((cause: unknown) => {
    setAccessToken(null);
    setUser(null);

    if (cause instanceof AuthApiError && cause.status === 401) {
      setStatus("unauthenticated");
      setError(null);
      return;
    }

    setStatus("error");
    setError(
      cause instanceof Error
        ? cause.message
        : "Unable to restore the admin session.",
    );
  }, []);

  const restoreSession = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      acceptSession(await refreshSession());
    } catch (cause) {
      rejectSession(cause);
    }
  }, [acceptSession, rejectSession]);

  useEffect(() => {
    let active = true;
    refreshSession()
      .then((session) => {
        if (active) acceptSession(session);
      })
      .catch((cause: unknown) => {
        if (active) rejectSession(cause);
      });

    return () => {
      active = false;
    };
  }, [acceptSession, rejectSession]);

  useEffect(() => {
    if (!accessToken) return;

    const delay = getRefreshDelay(accessToken);
    if (delay === null) return;

    const timer = window.setTimeout(() => {
      void restoreSession();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [accessToken, restoreSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const session = await loginRequest(email, password);
      acceptSession(session);
      return session.user;
    },
    [acceptSession],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    setAccessToken(null);
    setUser(null);
    setError(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      user,
      status,
      error,
      login,
      logout,
      restoreSession,
    }),
    [accessToken, user, status, error, login, logout, restoreSession],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider.");
  }

  return context;
}

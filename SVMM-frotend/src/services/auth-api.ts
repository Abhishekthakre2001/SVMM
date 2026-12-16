const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000/api/v1";

export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

let refreshRequest: Promise<AuthSession> | null = null;

async function request<T>(
  path: string,
  options: RequestInit,
): Promise<ApiResponse<T>> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new AuthApiError(
      "Unable to reach the authentication server. Check that the backend is running.",
      0,
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new AuthApiError(
      "The authentication server returned an invalid response.",
      response.status,
    );
  }

  if (!response.ok || !payload.success) {
    throw new AuthApiError(
      payload.message ?? "The authentication request failed.",
      response.status,
    );
  }

  return payload;
}

function requireSession(data: AuthSession | undefined): AuthSession {
  if (
    !data ||
    typeof data.accessToken !== "string" ||
    !data.user ||
    typeof data.user.email !== "string" ||
    typeof data.user.role !== "string"
  ) {
    throw new AuthApiError("The server returned an invalid sign-in session.", 502);
  }

  return data;
}

export async function login(
  email: string,
  password: string,
): Promise<AuthSession> {
  const response = await request<AuthSession>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  return requireSession(response.data);
}

export function refreshSession(): Promise<AuthSession> {
  if (refreshRequest) return refreshRequest;

  const refresh = () =>
    request<AuthSession>("/auth/refresh-token", { method: "POST" })
      .then((response) => requireSession(response.data));
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  const pendingRequest = (locks
    ? locks.request<Promise<AuthSession>>("svmm-auth-refresh", refresh)
      .then((session) => session)
    : refresh())
    .finally(() => {
      refreshRequest = null;
    });

  refreshRequest = pendingRequest;
  return pendingRequest;
}

export async function logout(): Promise<void> {
  await request<null>("/auth/logout", {
    method: "POST",
  });
}

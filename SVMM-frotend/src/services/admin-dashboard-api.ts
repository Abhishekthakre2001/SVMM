const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface AdminDashboardCounts {
  users: number;
  departments: number;
  doctors: number;
  highlights: number;
  news: number;
  events: number;
  bulletins: number;
  magazines: number;
  auditReports: number;
  annualReports: number;
  galleryImages: number;
  galleryCategories: number;
  galleryVideos: number;
  inquiries: number;
  shivBhaveJeevanSeva: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class AdminDashboardApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "AdminDashboardApiError";
  }
}

export async function getAdminDashboardCounts(
  accessToken: string,
): Promise<AdminDashboardCounts> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch {
    throw new AdminDashboardApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<AdminDashboardCounts>;
  try {
    payload = (await response.json()) as ApiResponse<AdminDashboardCounts>;
  } catch {
    throw new AdminDashboardApiError(
      "The server returned an invalid dashboard response.",
      response.status,
    );
  }
  if (!response.ok || !payload.success) {
    throw new AdminDashboardApiError(
      payload.message ?? "Unable to load dashboard counts.",
      response.status,
    );
  }
  if (!payload.data) {
    throw new AdminDashboardApiError(
      "The server returned no dashboard counts.",
      502,
    );
  }
  return payload.data;
}

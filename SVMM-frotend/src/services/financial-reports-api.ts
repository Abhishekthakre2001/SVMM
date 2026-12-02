const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export type FinancialReportType = "audit" | "annual";

export interface FinancialReport {
  id: number | string;
  report_type: FinancialReportType;
  title: string;
  file_url: string;
  created_at: string;
  updated_at: string;
}

export interface FinancialReportMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: FinancialReportMeta | null;
}

export class FinancialReportApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "FinancialReportApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      headers,
    });
  } catch {
    throw new FinancialReportApiError("Unable to reach the server. Please try again later.", 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new FinancialReportApiError("The server returned an invalid response.", response.status);
  }
  if (!response.ok || !payload.success) {
    throw new FinancialReportApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }
  return payload;
}

function requireData<T>(value: T | undefined, message: string): T {
  if (value === undefined || value === null) {
    throw new FinancialReportApiError(message, 502);
  }
  return value;
}

export async function listFinancialReports(options: {
  report_type?: FinancialReportType;
  page: number;
  limit: number;
  search?: string;
}): Promise<{ reports: FinancialReport[]; meta: FinancialReportMeta }> {
  const query = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });
  if (options.report_type) query.set("report_type", options.report_type);
  if (options.search?.trim()) query.set("search", options.search.trim());

  const response = await request<FinancialReport[]>(`/financial-reports?${query}`);
  return {
    reports: requireData(response.data, "The server returned no financial reports."),
    meta: requireData(
      response.meta ?? undefined,
      "The server returned incomplete financial report pagination.",
    ),
  };
}

export async function listAllFinancialReports(
  reportType: FinancialReportType,
): Promise<FinancialReport[]> {
  const reports: FinancialReport[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await listFinancialReports({
      report_type: reportType,
      page,
      limit: 100,
    });
    reports.push(...result.reports);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);
  return reports;
}

function reportFormData(title?: string, file?: File): FormData {
  const formData = new FormData();
  if (title !== undefined) formData.append("title", title.trim());
  if (file) formData.append("pdf_file", file);
  return formData;
}

export async function createFinancialReport(
  reportType: FinancialReportType,
  title: string,
  file: File,
  accessToken: string,
): Promise<FinancialReport> {
  const formData = reportFormData(title, file);
  formData.append("report_type", reportType);
  const response = await request<FinancialReport>("/financial-reports", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  });
  return requireData(response.data, "The server returned no created report.");
}

export async function updateFinancialReport(
  id: FinancialReport["id"],
  title: string,
  file: File | undefined,
  accessToken: string,
): Promise<FinancialReport> {
  const response = await request<FinancialReport>(`/financial-reports/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: reportFormData(title, file),
  });
  return requireData(response.data, "The server returned no updated report.");
}

export async function deleteFinancialReport(
  id: FinancialReport["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/financial-reports/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function getFinancialReportFileUrl(fileUrl: string): string {
  return new URL(fileUrl, new URL(API_BASE_URL).origin).toString();
}

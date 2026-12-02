const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface Magazine {
  id: number | string;
  magazine_name: string;
  pdf_file_url: string;
  created_at: string;
  updated_at: string;
}

export interface MagazineMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: MagazineMeta | null;
}

export class MagazineApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "MagazineApiError";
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
    throw new MagazineApiError("Unable to reach the server. Please try again later.", 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new MagazineApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok || !payload.success) {
    throw new MagazineApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }

  return payload;
}

function requireData<T>(value: T | undefined, message: string): T {
  if (value === undefined || value === null) {
    throw new MagazineApiError(message, 502);
  }
  return value;
}

function queryString({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search?.trim()) query.set("search", search.trim());
  return query.toString();
}

export async function listMagazines(options: {
  page: number;
  limit: number;
  search?: string;
}): Promise<{ magazines: Magazine[]; meta: MagazineMeta }> {
  const response = await request<Magazine[]>(`/magazines?${queryString(options)}`);
  return {
    magazines: requireData(response.data, "The server returned no magazine list."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete magazine pagination."),
  };
}

export async function listAllMagazines(): Promise<Magazine[]> {
  const magazines: Magazine[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await listMagazines({ page, limit: 100 });
    magazines.push(...result.magazines);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return magazines;
}

function magazineFormData(magazineName: string, pdfFile?: File): FormData {
  const formData = new FormData();
  formData.append("magazine_name", magazineName.trim());
  if (pdfFile) formData.append("pdf_file", pdfFile);
  return formData;
}

export async function createMagazine(
  magazineName: string,
  pdfFile: File,
  accessToken: string,
): Promise<Magazine> {
  const response = await request<Magazine>("/magazines", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: magazineFormData(magazineName, pdfFile),
  });
  return requireData(response.data, "The server returned no created magazine.");
}

export async function updateMagazine(
  id: Magazine["id"],
  magazineName: string,
  pdfFile: File | undefined,
  accessToken: string,
): Promise<Magazine> {
  const response = await request<Magazine>(`/magazines/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: magazineFormData(magazineName, pdfFile),
  });
  return requireData(response.data, "The server returned no updated magazine.");
}

export async function deleteMagazine(
  id: Magazine["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/magazines/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function getMagazinePdfUrl(fileUrl: string): string {
  return new URL(fileUrl, new URL(API_BASE_URL).origin).toString();
}

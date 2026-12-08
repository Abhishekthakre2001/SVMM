const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";
const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, "");

export type HomeHighlightImageKey =
  | "hospital-1"
  | "hospital-2"
  | "hospital-3";

export interface HomeHighlight {
  id: number | string;
  title: string;
  description: string;
  image_key: HomeHighlightImageKey;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface HomeHighlightMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: HomeHighlightMeta | null;
}

export class HomeHighlightApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "HomeHighlightApiError";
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
    throw new HomeHighlightApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new HomeHighlightApiError(
      "The server returned an invalid response.",
      response.status,
    );
  }
  if (!response.ok || !payload.success) {
    throw new HomeHighlightApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }
  return payload;
}

function requireData<T>(data: T | undefined, message: string): T {
  if (data === undefined || data === null) {
    throw new HomeHighlightApiError(message, 502);
  }
  return data;
}

function authHeaders(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

export function getHomeHighlightImageUrl(imageUrl: string | null): string {
  if (!imageUrl) return "";
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return `${API_ORIGIN}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
}

function highlightForm(fields: {
  title?: string;
  description?: string;
  image?: File;
}): FormData {
  const body = new FormData();
  if (fields.title !== undefined) body.set("title", fields.title);
  if (fields.description !== undefined) body.set("description", fields.description);
  if (fields.image) body.set("image", fields.image);
  return body;
}

function listQuery(options: { page: number; limit: number; search?: string }) {
  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });
  if (options.search?.trim()) params.set("search", options.search.trim());
  return params.toString();
}

export async function listHomeHighlights(
  options: { page: number; limit: number; search?: string },
  accessToken: string,
): Promise<{ highlights: HomeHighlight[]; meta: HomeHighlightMeta }> {
  const response = await request<HomeHighlight[]>(
    `/home-highlights?${listQuery(options)}`,
    { headers: authHeaders(accessToken) },
  );
  return {
    highlights: requireData(response.data, "The server returned no highlights."),
    meta: requireData(
      response.meta ?? undefined,
      "The server returned incomplete highlight pagination data.",
    ),
  };
}

export async function listPublicHomeHighlights(): Promise<HomeHighlight[]> {
  const highlights: HomeHighlight[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await request<HomeHighlight[]>(
      `/home-highlights/public?page=${page}&limit=100`,
    );
    highlights.push(
      ...requireData(response.data, "The server returned no public highlights."),
    );
    totalPages = requireData(
      response.meta ?? undefined,
      "The server returned incomplete highlight pagination data.",
    ).totalPages;
    page += 1;
  } while (page <= totalPages);
  return highlights;
}

export async function getHomeHighlightById(
  id: HomeHighlight["id"],
  accessToken: string,
): Promise<HomeHighlight> {
  const response = await request<HomeHighlight>(`/home-highlights/${id}`, {
    headers: authHeaders(accessToken),
  });
  return requireData(response.data, "The server returned no homepage highlight.");
}

export async function createHomeHighlight(
  fields: Pick<HomeHighlight, "title" | "description"> & { image: File },
  accessToken: string,
): Promise<HomeHighlight> {
  const response = await request<HomeHighlight>("/home-highlights", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: highlightForm(fields),
  });
  return requireData(response.data, "The server returned no created highlight.");
}

export async function updateHomeHighlight(
  id: HomeHighlight["id"],
  fields: Partial<Pick<HomeHighlight, "title" | "description">> & { image?: File },
  accessToken: string,
): Promise<HomeHighlight> {
  const response = await request<HomeHighlight>(`/home-highlights/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body: highlightForm(fields),
  });
  return requireData(response.data, "The server returned no updated highlight.");
}

export async function deleteHomeHighlight(
  id: HomeHighlight["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/home-highlights/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

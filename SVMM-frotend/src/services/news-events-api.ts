const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface NewsEventItem {
  id: number | string;
  title: string;
  description: string;
  date: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface Bulletin {
  id: number | string;
  title: string;
  description: string;
  pdf_file_url: string;
  created_at: string;
  updated_at: string;
}

export interface ContentMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: ContentMeta | null;
}

export class ContentApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ContentApiError";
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
    throw new ContentApiError("Unable to reach the server. Please try again later.", 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ContentApiError("The server returned an invalid response.", response.status);
  }
  if (!response.ok || !payload.success) {
    throw new ContentApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }
  return payload;
}

function requireData<T>(data: T | undefined, message: string): T {
  if (data === undefined || data === null) {
    throw new ContentApiError(message, 502);
  }
  return data;
}

function buildQuery({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search?.trim()) params.set("search", search.trim());
  return params.toString();
}

async function listItems<T>(path: string, options: {
  page: number;
  limit: number;
  search?: string;
}, message: string): Promise<{ items: T[]; meta: ContentMeta }> {
  const response = await request<T[]>(`${path}?${buildQuery(options)}`);
  return {
    items: requireData(response.data, message),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete pagination data."),
  };
}

async function getItem<T>(path: string, message: string): Promise<T> {
  const response = await request<T>(path);
  return requireData(response.data, message);
}

function authorization(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

function createNewsEventForm(fields: {
  title?: string;
  description?: string;
  date?: string;
  images?: File[];
}) {
  const formData = new FormData();
  if (fields.title !== undefined) formData.append("title", fields.title);
  if (fields.description !== undefined) formData.append("description", fields.description);
  if (fields.date !== undefined) formData.append("date", fields.date);
  fields.images?.forEach((image) => formData.append("images", image));
  return formData;
}

async function saveNewsEvent(
  path: string,
  method: "POST" | "PATCH",
  fields: { title?: string; description?: string; date?: string; images?: File[] },
  accessToken: string,
): Promise<NewsEventItem> {
  const response = await request<NewsEventItem>(path, {
    method,
    headers: authorization(accessToken),
    body: createNewsEventForm(fields),
  });
  return requireData(response.data, "The server returned no news or event record.");
}

async function deleteItem(path: string, accessToken: string): Promise<void> {
  await request<unknown>(path, { method: "DELETE", headers: authorization(accessToken) });
}

export async function listNews(options: { page: number; limit: number; search?: string }) {
  const result = await listItems<NewsEventItem>("/news", options, "The server returned no news list.");
  return { news: result.items, meta: result.meta };
}

export async function getNewsById(id: NewsEventItem["id"]) {
  return getItem<NewsEventItem>(`/news/${id}`, "The server returned no news item.");
}

export function createNews(
  fields: { title: string; description: string; date: string; images: File[] },
  accessToken: string,
) {
  return saveNewsEvent("/news", "POST", fields, accessToken);
}

export function updateNews(
  id: NewsEventItem["id"],
  fields: { title?: string; description?: string; date?: string; images?: File[] },
  accessToken: string,
) {
  return saveNewsEvent(`/news/${id}`, "PATCH", fields, accessToken);
}

export function deleteNews(id: NewsEventItem["id"], accessToken: string) {
  return deleteItem(`/news/${id}`, accessToken);
}

export async function listEvents(options: { page: number; limit: number; search?: string }) {
  const result = await listItems<NewsEventItem>("/events", options, "The server returned no event list.");
  return { events: result.items, meta: result.meta };
}

export async function getEventById(id: NewsEventItem["id"]) {
  return getItem<NewsEventItem>(`/events/${id}`, "The server returned no event.");
}

export function createEvent(
  fields: { title: string; description: string; date: string; images: File[] },
  accessToken: string,
) {
  return saveNewsEvent("/events", "POST", fields, accessToken);
}

export function updateEvent(
  id: NewsEventItem["id"],
  fields: { title?: string; description?: string; date?: string; images?: File[] },
  accessToken: string,
) {
  return saveNewsEvent(`/events/${id}`, "PATCH", fields, accessToken);
}

export function deleteEvent(id: NewsEventItem["id"], accessToken: string) {
  return deleteItem(`/events/${id}`, accessToken);
}

export async function listBulletins(options: { page: number; limit: number; search?: string }) {
  const result = await listItems<Bulletin>("/bulletins", options, "The server returned no bulletin list.");
  return { bulletins: result.items, meta: result.meta };
}

export async function getBulletinById(id: Bulletin["id"]) {
  return getItem<Bulletin>(`/bulletins/${id}`, "The server returned no bulletin.");
}

function createBulletinForm(fields: {
  title?: string;
  description?: string;
  pdfFile?: File;
}) {
  const formData = new FormData();
  if (fields.title !== undefined) formData.append("title", fields.title);
  if (fields.description !== undefined) formData.append("description", fields.description);
  if (fields.pdfFile) formData.append("pdf_file", fields.pdfFile);
  return formData;
}

async function saveBulletin(
  path: string,
  method: "POST" | "PATCH",
  fields: { title?: string; description?: string; pdfFile?: File },
  accessToken: string,
) {
  const response = await request<Bulletin>(path, {
    method,
    headers: authorization(accessToken),
    body: createBulletinForm(fields),
  });
  return requireData(response.data, "The server returned no bulletin record.");
}

export function createBulletin(
  fields: { title: string; description: string; pdfFile: File },
  accessToken: string,
) {
  return saveBulletin("/bulletins", "POST", fields, accessToken);
}

export function updateBulletin(
  id: Bulletin["id"],
  fields: { title?: string; description?: string; pdfFile?: File },
  accessToken: string,
) {
  return saveBulletin(`/bulletins/${id}`, "PATCH", fields, accessToken);
}

export function deleteBulletin(id: Bulletin["id"], accessToken: string) {
  return deleteItem(`/bulletins/${id}`, accessToken);
}

export function getContentFileUrl(filePath: string): string {
  return new URL(filePath, new URL(API_BASE_URL).origin).toString();
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface GalleryCategory {
  id: number | string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: number | string;
  category_id: number | string;
  category_name: string;
  ititle: string;
  image: string;
  created_at: string;
  updated_at: string;
}

export interface GalleryVideo {
  id: number | string;
  category_id: number | string;
  category_name: string;
  title: string;
  description: string | null;
  embed_url: string;
  created_at: string;
  updated_at: string;
}

export interface GalleryMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: GalleryMeta | null;
}

export class GalleryApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "GalleryApiError";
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
    throw new GalleryApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new GalleryApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok || !payload.success) {
    throw new GalleryApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }

  return payload;
}

function authHeaders(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

function requireData<T>(data: T | undefined, message: string): T {
  if (data === undefined || data === null) {
    throw new GalleryApiError(message, 502);
  }
  return data;
}

function listQuery({
  page,
  limit,
  search,
  categoryId,
}: {
  page: number;
  limit: number;
  search?: string;
  categoryId?: string;
}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search?.trim()) params.set("search", search.trim());
  if (categoryId) params.set("category_id", categoryId);
  return params.toString();
}

export async function listGalleryCategories(options: {
  page: number;
  limit: number;
  search?: string;
}): Promise<{ categories: GalleryCategory[]; meta: GalleryMeta }> {
  const response = await request<GalleryCategory[]>(
    `/gallery-categories?${listQuery(options)}`,
  );
  return {
    categories: requireData(response.data, "The server returned no categories."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete category pagination."),
  };
}

export function getGalleryCategories(
  options: { page: number; limit: number; search?: string } = { page: 1, limit: 10 },
) {
  return listGalleryCategories(options);
}

export async function getGalleryCategoryById(
  id: GalleryCategory["id"],
): Promise<GalleryCategory> {
  const response = await request<GalleryCategory>(`/gallery-categories/${id}`);
  return requireData(response.data, "The server returned no category.");
}

export async function listAllGalleryCategories(): Promise<GalleryCategory[]> {
  const categories: GalleryCategory[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await listGalleryCategories({ page, limit: 100 });
    categories.push(...result.categories);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return categories;
}

export async function createGalleryCategory(
  name: string,
  accessToken: string,
): Promise<GalleryCategory> {
  const response = await request<GalleryCategory>("/gallery-categories", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ name }),
  });
  return requireData(response.data, "The server returned no category.");
}

export async function updateGalleryCategory(
  id: GalleryCategory["id"],
  name: string,
  accessToken: string,
): Promise<GalleryCategory> {
  const response = await request<GalleryCategory>(`/gallery-categories/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ name }),
  });
  return requireData(response.data, "The server returned no updated category.");
}

export async function deleteGalleryCategory(
  id: GalleryCategory["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/gallery-categories/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

export async function listGalleryImages(options: {
  page: number;
  limit: number;
  search?: string;
  categoryId?: string;
}): Promise<{ images: GalleryImage[]; meta: GalleryMeta }> {
  const response = await request<GalleryImage[]>(`/gallery?${listQuery(options)}`);
  return {
    images: requireData(response.data, "The server returned no gallery images."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete gallery pagination."),
  };
}

export function getGallery(
  options: {
    page: number;
    limit: number;
    search?: string;
    categoryId?: string;
  } = { page: 1, limit: 10 },
) {
  return listGalleryImages(options);
}

export async function getGalleryById(
  id: GalleryImage["id"],
): Promise<GalleryImage> {
  const response = await request<GalleryImage>(`/gallery/${id}`);
  return requireData(response.data, "The server returned no gallery image.");
}

export async function createGalleryImage(
  fields: { categoryId: string; title: string; image: File },
  accessToken: string,
): Promise<GalleryImage> {
  const formData = new FormData();
  formData.append("category_id", fields.categoryId);
  formData.append("ititle", fields.title);
  formData.append("image", fields.image);
  const response = await request<GalleryImage>("/gallery", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: formData,
  });
  return requireData(response.data, "The server returned no gallery image.");
}

export async function updateGalleryImage(
  id: GalleryImage["id"],
  fields: { categoryId: string; title: string; image?: File },
  accessToken: string,
): Promise<GalleryImage> {
  const formData = new FormData();
  formData.append("category_id", fields.categoryId);
  formData.append("ititle", fields.title);
  if (fields.image) formData.append("image", fields.image);
  const response = await request<GalleryImage>(`/gallery/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body: formData,
  });
  return requireData(response.data, "The server returned no updated gallery image.");
}

export async function deleteGalleryImage(
  id: GalleryImage["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/gallery/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

export async function listGalleryVideos(options: {
  page: number;
  limit: number;
  search?: string;
  categoryId?: string;
}): Promise<{ videos: GalleryVideo[]; meta: GalleryMeta }> {
  const response = await request<GalleryVideo[]>(`/gallery-videos?${listQuery(options)}`);
  return {
    videos: requireData(response.data, "The server returned no gallery videos."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete video pagination."),
  };
}

export async function getGalleryVideoById(
  id: GalleryVideo["id"],
): Promise<GalleryVideo> {
  const response = await request<GalleryVideo>(`/gallery-videos/${id}`);
  return requireData(response.data, "The server returned no gallery video.");
}

export async function createGalleryVideo(
  fields: {
    categoryId: string;
    title: string;
    description: string;
    embedCode: string;
  },
  accessToken: string,
): Promise<GalleryVideo> {
  const response = await request<GalleryVideo>("/gallery-videos", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify({
      category_id: fields.categoryId,
      title: fields.title,
      description: fields.description,
      embed_code: fields.embedCode,
    }),
  });
  return requireData(response.data, "The server returned no gallery video.");
}

export async function updateGalleryVideo(
  id: GalleryVideo["id"],
  fields: {
    categoryId: string;
    title: string;
    description: string;
    embedCode: string;
  },
  accessToken: string,
): Promise<GalleryVideo> {
  const response = await request<GalleryVideo>(`/gallery-videos/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body: JSON.stringify({
      category_id: fields.categoryId,
      title: fields.title,
      description: fields.description,
      embed_code: fields.embedCode,
    }),
  });
  return requireData(response.data, "The server returned no updated gallery video.");
}

export async function deleteGalleryVideo(
  id: GalleryVideo["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/gallery-videos/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

export function getYoutubeVideoId(embedUrl: string): string | null {
  try {
    const url = new URL(embedUrl);
    if (url.hostname !== "www.youtube-nocookie.com") return null;
    return url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})$/)?.[1] ?? null;
  } catch {
    return null;
  }
}

export const createGallery = createGalleryImage;
export const updateGallery = updateGalleryImage;
export const deleteGallery = deleteGalleryImage;

export function getGalleryImageUrl(imagePath: string): string {
  const apiUrl = new URL(API_BASE_URL);
  return new URL(imagePath, apiUrl.origin).toString();
}

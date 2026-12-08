const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, "");

export interface Doctor {
  id: number | string;
  department_id: number | string;
  department: string;
  doctorname: string;
  degree: string;
  profile_image: string | null;
  is_active: boolean | number;
  created_at: string;
  updated_at: string;
}

export interface DoctorMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: DoctorMeta | null;
}

export class DoctorApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "DoctorApiError";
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
    throw new DoctorApiError("Unable to reach the server. Please try again later.", 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new DoctorApiError("The server returned an invalid response.", response.status);
  }
  if (!response.ok || !payload.success) {
    throw new DoctorApiError(payload.message ?? "The request could not be completed.", response.status);
  }
  return payload;
}

function requireData<T>(data: T | undefined, message: string): T {
  if (data === undefined || data === null) throw new DoctorApiError(message, 502);
  return data;
}

function authHeaders(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

export function getDoctorProfileImageUrl(image: string | null): string {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? image : `/${image}`}`;
}

function doctorQuery(options: {
  page: number;
  limit: number;
  search?: string;
  departmentId?: string;
  isActive?: "" | "0" | "1";
}): string {
  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });
  if (options.search?.trim()) params.set("search", options.search.trim());
  if (options.departmentId) params.set("department_id", options.departmentId);
  if (options.isActive) params.set("is_active", options.isActive);
  return params.toString();
}

export async function listDoctors(
  options: {
    page: number;
    limit: number;
    search?: string;
    departmentId?: string;
    isActive?: "" | "0" | "1";
  },
  accessToken: string,
): Promise<{ doctors: Doctor[]; meta: DoctorMeta }> {
  const response = await request<Doctor[]>(`/doctors?${doctorQuery(options)}`, {
    headers: authHeaders(accessToken),
  });
  return {
    doctors: requireData(response.data, "The server returned no doctors."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete pagination data."),
  };
}

export async function listAllDoctors(): Promise<Doctor[]> {
  const doctors: Doctor[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await request<Doctor[]>(
      `/doctors/public?page=${page}&limit=100`,
    );
    doctors.push(...requireData(response.data, "The server returned no public doctors."));
    totalPages = requireData(response.meta ?? undefined, "The server returned incomplete pagination data.").totalPages;
    page += 1;
  } while (page <= totalPages);
  return doctors;
}

export async function getDoctorById(
  id: Doctor["id"],
  accessToken: string,
): Promise<Doctor> {
  const response = await request<Doctor>(`/doctors/${id}`, {
    headers: authHeaders(accessToken),
  });
  return requireData(response.data, "The server returned no doctor.");
}

export async function createDoctor(
  fields: {
    department_id: string;
    doctorname: string;
    degree: string;
    profileImage?: File;
  },
  accessToken: string,
): Promise<Doctor> {
  const body = new FormData();
  body.set("department_id", fields.department_id);
  body.set("doctorname", fields.doctorname);
  body.set("degree", fields.degree);
  if (fields.profileImage) body.set("profile_image", fields.profileImage);
  const response = await request<Doctor>("/doctors", {
    method: "POST",
    headers: authHeaders(accessToken),
    body,
  });
  return requireData(response.data, "The server returned no created doctor.");
}

export async function updateDoctor(
  id: Doctor["id"],
  fields: {
    department_id: string;
    doctorname: string;
    degree: string;
    is_active: boolean;
    profileImage?: File;
  },
  accessToken: string,
): Promise<Doctor> {
  const body = new FormData();
  body.set("department_id", fields.department_id);
  body.set("doctorname", fields.doctorname);
  body.set("degree", fields.degree);
  body.set("is_active", String(fields.is_active));
  if (fields.profileImage) body.set("profile_image", fields.profileImage);
  const response = await request<Doctor>(`/doctors/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body,
  });
  return requireData(response.data, "The server returned no updated doctor.");
}

export async function deleteDoctor(
  id: Doctor["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/doctors/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

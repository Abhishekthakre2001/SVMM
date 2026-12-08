const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface Department {
  id: number | string;
  department: string;
  is_active: boolean | number;
  created_at: string;
  updated_at: string;
}

export interface DepartmentMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: DepartmentMeta | null;
}

export class DepartmentApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "DepartmentApiError";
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
    throw new DepartmentApiError("Unable to reach the server. Please try again later.", 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new DepartmentApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok || !payload.success) {
    throw new DepartmentApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }
  return payload;
}

function requireData<T>(data: T | undefined, message: string): T {
  if (data === undefined || data === null) throw new DepartmentApiError(message, 502);
  return data;
}

function authHeaders(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

function departmentQuery(options: {
  page: number;
  limit: number;
  search?: string;
  isActive?: "" | "0" | "1";
}): string {
  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });
  if (options.search?.trim()) params.set("search", options.search.trim());
  if (options.isActive) params.set("is_active", options.isActive);
  return params.toString();
}

export async function listDepartments(
  options: { page: number; limit: number; search?: string; isActive?: "" | "0" | "1" },
  accessToken: string,
): Promise<{ departments: Department[]; meta: DepartmentMeta }> {
  const response = await request<Department[]>(
    `/departments?${departmentQuery(options)}`,
    { headers: authHeaders(accessToken) },
  );
  return {
    departments: requireData(response.data, "The server returned no departments."),
    meta: requireData(response.meta ?? undefined, "The server returned incomplete pagination data."),
  };
}

export async function listAllDepartments(
  accessToken: string,
  activeOnly = false,
): Promise<Department[]> {
  const departments: Department[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await listDepartments({
      page,
      limit: 100,
      isActive: activeOnly ? "1" : "",
    }, accessToken);
    departments.push(...result.departments);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);
  return departments;
}

export async function listPublicDepartments(): Promise<Department[]> {
  const departments: Department[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await request<Department[]>(
      `/departments/public?page=${page}&limit=100`,
    );
    departments.push(...requireData(response.data, "The server returned no public departments."));
    totalPages = requireData(
      response.meta ?? undefined,
      "The server returned incomplete department pagination.",
    ).totalPages;
    page += 1;
  } while (page <= totalPages);
  return departments;
}

export async function getDepartmentById(
  id: Department["id"],
  accessToken: string,
): Promise<Department> {
  const response = await request<Department>(`/departments/${id}`, {
    headers: authHeaders(accessToken),
  });
  return requireData(response.data, "The server returned no department.");
}

export async function createDepartment(
  department: string,
  accessToken: string,
): Promise<Department> {
  const response = await request<Department>("/departments", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ department }),
  });
  return requireData(response.data, "The server returned no created department.");
}

export async function updateDepartment(
  id: Department["id"],
  fields: { department?: string; is_active?: boolean },
  accessToken: string,
): Promise<Department> {
  const response = await request<Department>(`/departments/${id}`, {
    method: "PATCH",
    headers: authHeaders(accessToken),
    body: JSON.stringify(fields),
  });
  return requireData(response.data, "The server returned no updated department.");
}

export async function deleteDepartment(
  id: Department["id"],
  accessToken: string,
): Promise<void> {
  await request<unknown>(`/departments/${id}`, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}

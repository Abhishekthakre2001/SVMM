const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface ContactInquiry {
  id: number | string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "open" | "resolved";
  remark: string | null;
  created_at: string;
  updated_at: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  } | null;
}

export class ContactApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ContactApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ContactApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ContactApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok || !payload.success) {
    throw new ContactApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }

  return payload;
}

export async function submitContact(values: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<ContactInquiry> {
  const response = await request<ContactInquiry>("/contacts", {
    method: "POST",
    body: JSON.stringify(values),
  });
  if (!response.data) throw new ContactApiError("The server returned no inquiry.", 502);
  return response.data;
}

export async function listContactInquiries(
  {
    page,
    limit,
    search,
    status,
  }: {
    page: number;
    limit: number;
    search: string;
    status: "" | "open" | "resolved";
  },
  accessToken: string,
) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  const response = await request<ContactInquiry[]>(`/contacts?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.data || !response.meta) {
    throw new ContactApiError("The server returned an incomplete inquiry list.", 502);
  }
  return { contacts: response.data, meta: response.meta };
}

export async function updateContactInquiry(
  id: ContactInquiry["id"],
  fields: { status: ContactInquiry["status"]; remark: string | null },
  accessToken: string,
): Promise<ContactInquiry> {
  const response = await request<ContactInquiry>(`/contacts/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(fields),
  });
  if (!response.data) throw new ContactApiError("The server returned no updated inquiry.", 502);
  return response.data;
}

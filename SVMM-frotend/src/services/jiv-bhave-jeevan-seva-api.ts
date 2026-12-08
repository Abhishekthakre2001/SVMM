
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

export interface JivBhaveJeevanSevaInquiry {
  id: number | string;
  fullname: string;
  email: string;
  contact: string;
  city: string;
  country: string;
  comment: string;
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

export class JivBhaveJeevanSevaApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "JivBhaveJeevanSevaApiError";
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
    throw new JivBhaveJeevanSevaApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<T>;

  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new JivBhaveJeevanSevaApiError(
      "The server returned an invalid response.",
      response.status,
    );
  }

  if (!response.ok || !payload.success) {
    throw new JivBhaveJeevanSevaApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }

  return payload;
}

export async function submitJivBhaveJeevanSeva(
  values: {
    fullname: string;
    email: string;
    contact: string;
    city: string;
    country: string;
    comment: string;
  },
): Promise<JivBhaveJeevanSevaInquiry> {
  const response = await request<JivBhaveJeevanSevaInquiry>(
    "/jiv-bhave-jeevan-seva",
    {
      method: "POST",
      body: JSON.stringify(values),
    },
  );

  if (!response.data) {
    throw new JivBhaveJeevanSevaApiError(
      "The server returned no registration.",
      502,
    );
  }

  return response.data;
}

export async function listJivBhaveJeevanSevaInquiries(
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
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.set("search", search);
  if (status) params.set("status", status);

  const response = await request<JivBhaveJeevanSevaInquiry[]>(
    `/jiv-bhave-jeevan-seva?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!response.data || !response.meta) {
    throw new JivBhaveJeevanSevaApiError(
      "The server returned an incomplete registration list.",
      502,
    );
  }

  return {
    registrations: response.data,
    meta: response.meta,
  };
}

export async function updateJivBhaveJeevanSevaInquiry(
  id: JivBhaveJeevanSevaInquiry["id"],
  fields: {
    status: JivBhaveJeevanSevaInquiry["status"];
    remark: string | null;
  },
  accessToken: string,
): Promise<JivBhaveJeevanSevaInquiry> {
  const response = await request<JivBhaveJeevanSevaInquiry>(
    `/jiv-bhave-jeevan-seva/${id}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(fields),
    },
  );

  if (!response.data) {
    throw new JivBhaveJeevanSevaApiError(
      "The server returned no updated registration.",
      502,
    );
  }

  return response.data;
}

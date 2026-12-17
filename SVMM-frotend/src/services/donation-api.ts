const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://localhost:5000/api/v1";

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

export interface Donation {
  id: number | string;
  donor_name: string;
  email: string;
  mobile: string;
  pan: string;
  date_of_birth: string | null;
  country_id: number | string;
  state_id: number | string | null;
  state_name: string | null;
  district_id: number | string | null;
  district_name: string | null;
  street: string | null;
  pin_code: string | null;
  purpose: string;
  amount_paise: number | string;
  currency: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  payment_status: "pending" | "paid";
  created_at: string;
}

export interface DonationLocation {
  id: number | string;
  name: string;
}

export class DonationApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "DonationApiError";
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
    throw new DonationApiError(
      "Unable to reach the server. Please try again later.",
      0,
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new DonationApiError(
      "The server returned an invalid response.",
      response.status,
    );
  }
  if (!response.ok || !payload.success) {
    throw new DonationApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  }
  return payload;
}

export async function createDonationOrder(values: {
  name: string;
  email: string;
  mobile: string;
  pan: string;
  dateOfBirth: string;
  stateId: string;
  districtId: string;
  street: string;
  pinCode: string;
  purpose: string;
  amount: number;
}, idempotencyKey?: string) {
  const response = await request<{
    donationId: string;
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
  }>("/donations/orders", {
    method: "POST",
    body: JSON.stringify(values),
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
  if (!response.data) {
    throw new DonationApiError("The server returned no donation order.", 502);
  }
  return response.data;
}

export async function listDonationStates() {
  const response = await request<DonationLocation[]>("/donations/locations/states");
  if (!response.data) {
    throw new DonationApiError("The server returned no donation states.", 502);
  }
  return response.data;
}

export async function listDonationDistricts(stateId: string) {
  const params = new URLSearchParams({ stateId });
  const response = await request<DonationLocation[]>(
    `/donations/locations/districts?${params.toString()}`,
  );
  if (!response.data) {
    throw new DonationApiError("The server returned no donation districts.", 502);
  }
  return response.data;
}

export async function verifyDonationPayment(values: {
  donationId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const response = await request<{ donationId: string; paymentStatus: "paid" }>(
    "/donations/verify",
    {
      method: "POST",
      body: JSON.stringify(values),
    },
  );
  if (!response.data) {
    throw new DonationApiError("The server returned no payment confirmation.", 502);
  }
  return response.data;
}

export async function listDonations(
  {
    page,
    limit,
    search,
    status,
  }: {
    page: number;
    limit: number;
    search: string;
    status: "" | "pending" | "paid";
  },
  accessToken: string,
) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  const response = await request<Donation[]>(`/donations?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.data || !response.meta) {
    throw new DonationApiError("The server returned an incomplete donation list.", 502);
  }
  return { donations: response.data, meta: response.meta };
}

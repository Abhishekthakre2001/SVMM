"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  DonationApiError,
  listDonations,
  type Donation,
} from "@/services/donation-api";

const pageSize = 10;
function formatAmount(amountPaise: number | string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amountPaise) / 100);
}

export function DonationsManager() {
  const { accessToken } = useAdminAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState<"" | "pending" | "paid">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const requestKey = `${page}:${pageSize}:${appliedSearch}:${status}:${refreshKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    listDonations(
      { page, limit: pageSize, search: appliedSearch, status },
      accessToken,
    )
      .then(({ donations: result, meta }) => {
        if (!active) return;
        setDonations(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof DonationApiError
            ? cause.message
            : "Unable to load donations.",
        );
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, status, refreshKey, requestKey]);

  const columns: AdminTableColumn<Donation>[] = [
    {
      id: "donor",
      header: "Donor",
      cell: (donation) => (
        <div>
          <p className="font-medium">{donation.donor_name}</p>
          <a className="text-xs text-muted hover:text-primary" href={`mailto:${donation.email}`}>
            {donation.email}
          </a>
        </div>
      ),
    },
    {
      id: "mobile",
      header: "Mobile",
      cell: (donation) => (
        <a className="whitespace-nowrap hover:text-primary" href={`tel:${donation.mobile}`}>
          {donation.mobile}
        </a>
      ),
    },
    {
      id: "dateOfBirth",
      header: "Date of birth",
      cell: (donation) => (
        <span className="whitespace-nowrap text-xs">
          {formatDisplayDate(donation.date_of_birth)}
        </span>
      ),
    },
    {
      id: "address",
      header: "Address",
      cell: (donation) => (
        <div className="max-w-56 text-xs">
          <p className="text-muted">
            {[donation.street, donation.district_name, donation.state_name, donation.pin_code]
              .filter(Boolean)
              .join(", ") || "—"}
          </p>
        </div>
      ),
    },
    {
      id: "pan",
      header: "PAN",
      cell: (donation) => <span className="font-mono text-xs">{donation.pan}</span>,
    },
    {
      id: "purpose",
      header: "Purpose",
      cell: (donation) => (
        <p title={donation.purpose} className="line-clamp-2 max-w-56">
          {donation.purpose}
        </p>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      cell: (donation) => (
        <span className="whitespace-nowrap font-semibold">
          {formatAmount(donation.amount_paise, donation.currency)}
        </span>
      ),
    },
    {
      id: "payment",
      header: "Payment",
      cell: (donation) => (
        <div className="space-y-1">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              donation.payment_status === "paid"
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {donation.payment_status === "paid" ? "Paid" : "Pending"}
          </span>
          {donation.razorpay_payment_id && (
            <p className="max-w-40 truncate text-[10px] text-muted" title={donation.razorpay_payment_id}>
              {donation.razorpay_payment_id}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "submitted",
      header: "Received",
      cell: (donation) => (
        <time className="whitespace-nowrap text-xs text-muted" dateTime={donation.created_at}>
          {formatDisplayDate(donation.created_at)}
        </time>
      ),
    },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search donations</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search donor, email, mobile, purpose, or payment ID"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary"
          />
        </label>
        <label className="text-sm">
          <span className="sr-only">Filter by payment status</span>
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value as "" | "pending" | "paid");
            }}
            className="min-h-10 min-w-36 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="">All payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          className="min-h-10 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:border-primary hover:text-primary"
        >
          Refresh
        </button>
      </div>

      {!loading && error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <AdminDataTable
        columns={columns}
        rows={donations}
        rowKey={(donation) => String(donation.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading donations..."
        emptyTitle="No donations found"
        emptyDescription="Online donation submissions will appear here."
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Page {page} of {Math.max(totalPages, 1)}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Save, Search } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  ContactApiError,
  listContactInquiries,
  updateContactInquiry,
  type ContactInquiry,
} from "@/services/contact-api";

const pageSize = 10;

export function InquiriesManager() {
  const { accessToken } = useAdminAuth();
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState<"" | "open" | "resolved">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquiry | null>(null);
  const [editStatus, setEditStatus] = useState<"open" | "resolved">("open");
  const [remark, setRemark] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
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
    listContactInquiries(
      { page, limit: pageSize, search: appliedSearch, status },
      accessToken,
    )
      .then(({ contacts: result, meta }) => {
        if (!active) return;
        setContacts(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof ContactApiError
            ? cause.message
            : "Unable to load contact inquiries.",
        );
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, status, refreshKey, requestKey]);

  const openEditor = (inquiry: ContactInquiry) => {
    setSelectedInquiry(inquiry);
    setEditStatus(inquiry.status);
    setRemark(inquiry.remark ?? "");
    setSaveError("");
  };

  const columns: AdminTableColumn<ContactInquiry>[] = [
    {
      id: "name",
      header: "Name",
      cell: (inquiry) => <span className="font-medium">{inquiry.name}</span>,
    },
    {
      id: "contact",
      header: "Contact",
      cell: (inquiry) => (
        <div className="space-y-1 text-xs">
          <a className="block hover:text-primary" href={`mailto:${inquiry.email}`}>
            {inquiry.email}
          </a>
          <a className="block hover:text-primary" href={`tel:${inquiry.phone}`}>
            {inquiry.phone}
          </a>
        </div>
      ),
    },
    {
      id: "message",
      header: "Message",
      cell: (inquiry) => (
        <p title={inquiry.message} className="line-clamp-2 max-w-[22rem] whitespace-pre-wrap">
          {inquiry.message}
        </p>
      ),
    },
    {
      id: "submitted",
      header: "Received",
      cell: (inquiry) => (
        <time className="whitespace-nowrap text-xs text-muted" dateTime={inquiry.created_at}>
          {formatDisplayDate(inquiry.created_at)}
        </time>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (inquiry) => (
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${inquiry.status === "resolved"
              ? "bg-green-100 text-green-800"
              : "bg-amber-100 text-amber-800"
            }`}
        >
          {inquiry.status === "resolved" ? "Resolved" : "Open"}
        </span>
      ),
    },
    {
      id: "remark",
      header: "Admin remark",
      cell: (inquiry) => (
        <span className="line-clamp-2 max-w-48 text-xs text-muted">
          {inquiry.remark || "No remark"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (inquiry) => (
        <button
          type="button"
          onClick={() => openEditor(inquiry)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
        >
          <Pencil size={13} /> Edit
        </button>
      ),
    },
  ];

  const updateContact = (updated: ContactInquiry) => {
    setContacts((current) =>
      current.map((contact) => (contact.id === updated.id ? updated : contact)),
    );
    setRefreshKey((current) => current + 1);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedInquiry || !accessToken) return;
    setSaving(true);
    setSaveError("");
    try {
      const updated = await updateContactInquiry(
        selectedInquiry.id,
        { status: editStatus, remark: remark.trim() || null },
        accessToken,
      );
      updateContact(updated);
      setSelectedInquiry(null);
    } catch (cause) {
      setSaveError(
        cause instanceof ContactApiError
          ? cause.message
          : "Unable to update this inquiry.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search contact inquiries</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search name, email, mobile, or message"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary"
          />
        </label>
        <label className="text-sm">
          <span className="sr-only">Filter by status</span>
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value as "" | "open" | "resolved");
            }}
            className="min-h-10 min-w-36 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
      </div>

      {!loading && error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <AdminDataTable
        columns={columns}
        rows={contacts}
        rowKey={(inquiry) => String(inquiry.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading contact inquiries..."
        emptyTitle="No contact inquiries found"
        emptyDescription="New website contact submissions will appear here."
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

      <AdminModal
        isOpen={selectedInquiry !== null}
        title="Update contact inquiry"
        description={selectedInquiry ? `Inquiry from ${selectedInquiry.name}` : undefined}
        onClose={() => setSelectedInquiry(null)}
        closeDisabled={saving}
      >
        {selectedInquiry && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-lg bg-background p-3">
              <p className="text-xs font-medium text-foreground">Message</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-muted">
                {selectedInquiry.message}
              </p>
            </div>
            <label className="block text-xs font-medium text-foreground">
              Admin remark
              <textarea
                value={remark}
                onChange={(event) => setRemark(event.target.value)}
                maxLength={2000}
                rows={4}
                placeholder="Add a note about this inquiry"
                className="mt-1.5 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary"
              />
            </label>
            <label className="block text-xs font-medium text-foreground">
              Status
              <select
                value={editStatus}
                onChange={(event) => setEditStatus(event.target.value as "open" | "resolved")}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
              >
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
            {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => setSelectedInquiry(null)}
                className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
              >
                <Save size={14} /> {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </AdminModal>
    </section>
  );
}

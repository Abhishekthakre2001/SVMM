"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  createFinancialReport,
  deleteFinancialReport,
  FinancialReportApiError,
  getFinancialReportFileUrl,
  listFinancialReports,
  type FinancialReport,
  type FinancialReportType,
  updateFinancialReport,
} from "@/services/financial-reports-api";

const pageSize = 10;
const maxPdfSize = 20 * 1024 * 1024;

export function FinancialReportsManager({
  reportType,
}: {
  reportType: FinancialReportType;
}) {
  const { accessToken } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reportLabel = reportType === "audit" ? "audit report" : "annual report";
  const [reports, setReports] = useState<FinancialReport[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<FinancialReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FinancialReport | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${reportType}:${page}:${appliedSearch}:${refreshKey}`;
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
    listFinancialReports({
      report_type: reportType,
      page,
      limit: pageSize,
      search: appliedSearch,
    })
      .then(({ reports: result, meta }) => {
        if (!active) return;
        setReports(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof FinancialReportApiError
            ? cause.message
            : `Unable to load ${reportLabel}s.`);
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, reportType, page, appliedSearch, refreshKey, requestKey, reportLabel]);

  const openEditor = (report?: FinancialReport) => {
    setSelected(report ?? null);
    setTitle(report?.title ?? "");
    setPdfFile(null);
    setSaveError("");
    setSuccess("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setEditorOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSaveError("");
    if (!file) {
      setPdfFile(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf")
      || (file.type && file.type !== "application/pdf")) {
      setPdfFile(null);
      event.target.value = "";
      setSaveError("Select a valid PDF file.");
      return;
    }
    if (file.size > maxPdfSize) {
      setPdfFile(null);
      event.target.value = "";
      setSaveError("PDF size must not exceed 20 MB.");
      return;
    }
    setPdfFile(file);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    if (!selected && !pdfFile) {
      setSaveError("Select a PDF file for this report.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      if (selected) {
        await updateFinancialReport(selected.id, title.trim(), pdfFile ?? undefined, accessToken);
      } else if (pdfFile) {
        await createFinancialReport(reportType, title.trim(), pdfFile, accessToken);
      }
      setSuccess(`${reportLabel} ${selected ? "updated" : "created"} successfully.`);
      setEditorOpen(false);
      setSelected(null);
      setPdfFile(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof FinancialReportApiError
        ? cause.message
        : `Unable to save this ${reportLabel}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteFinancialReport(deleteTarget.id, accessToken);
      setSuccess(`${reportLabel} deleted successfully.`);
      setDeleteTarget(null);
      if (reports.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof FinancialReportApiError
        ? cause.message
        : `Unable to delete this ${reportLabel}.`);
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<FinancialReport>[] = [
    {
      id: "title",
      header: "Title",
      cell: (report) => (
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileText size={18} />
          </span>
          <span className="font-medium">{report.title}</span>
        </div>
      ),
    },
    {
      id: "file",
      header: "File",
      cell: (report) => (
        <a
          href={getFinancialReportFileUrl(report.file_url)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-primary hover:underline"
        >
          View PDF
        </a>
      ),
    },
    {
      id: "created",
      header: "Created",
      cell: (report) => (
        <time dateTime={report.created_at} className="text-xs text-muted">
          {formatDisplayDate(report.created_at)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (report) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEditor(report)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            aria-label={`Delete ${report.title}`}
            onClick={() => {
              setDeleteTarget(report);
              setSaveError("");
            }}
            className="grid size-9 place-items-center rounded-lg border border-border text-muted hover:border-red-300 hover:text-red-700"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search {reportLabel}s</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder={`Search ${reportLabel}s by title`}
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} /> Add {reportLabel}
        </button>
      </div>

      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={reports}
        rowKey={(report) => String(report.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage={`Loading ${reportLabel}s...`}
        emptyTitle={`No ${reportLabel}s found`}
        emptyDescription={`Add a ${reportLabel} PDF to publish it in the Financials menu.`}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Page {page} of {Math.max(totalPages, 1)}</p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium disabled:opacity-50"
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium disabled:opacity-50"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <AdminModal
        isOpen={editorOpen}
        title={`${selected ? "Edit" : "Add"} ${reportLabel}`}
        description="Manage the report title and PDF shown on the public Financials menu."
        onClose={() => setEditorOpen(false)}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Title
            <input
              autoFocus
              required
              maxLength={255}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
            />
          </label>
          <label className="block text-xs font-medium">
            PDF file {selected && <span className="font-normal text-muted">(optional; choose to replace)</span>}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              required={!selected}
              onChange={handleFileChange}
              className="mt-1.5 block min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
            />
            <span className="mt-1 block font-normal text-muted">PDF only, maximum 20 MB.</span>
          </label>
          {pdfFile && <p className="text-xs text-muted">Selected: {pdfFile.name}</p>}
          {selected && (
            <a
              href={getFinancialReportFileUrl(selected.file_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex text-xs font-semibold text-primary hover:underline"
            >
              Open current PDF
            </a>
          )}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setEditorOpen(false)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">
              {saving ? "Saving..." : selected ? "Save changes" : "Upload report"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title={`Delete ${reportLabel}`}
        description={deleteTarget ? `Delete “${deleteTarget.title}” and its PDF? This cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">
              {saving ? "Deleting..." : `Delete ${reportLabel}`}
            </button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

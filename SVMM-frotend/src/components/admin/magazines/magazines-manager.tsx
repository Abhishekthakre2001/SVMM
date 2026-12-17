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
  createMagazine,
  deleteMagazine,
  getMagazinePdfUrl,
  listMagazines,
  MagazineApiError,
  updateMagazine,
  type Magazine,
} from "@/services/magazine-api";

const pageSize = 10;
const maxPdfSize = 20 * 1024 * 1024;

export function MagazinesManager() {
  const { accessToken } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<Magazine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Magazine | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [magazineName, setMagazineName] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${page}:${appliedSearch}:${refreshKey}`;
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
    listMagazines({ page, limit: pageSize, search: appliedSearch })
      .then(({ magazines: result, meta }) => {
        if (!active) return;
        setMagazines(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof MagazineApiError
            ? cause.message
            : "Unable to load magazines.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, refreshKey, requestKey]);

  const openEditor = (magazine?: Magazine) => {
    setSelected(magazine ?? null);
    setMagazineName(magazine?.magazine_name ?? "");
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
      setSaveError("Select a PDF file for the new magazine.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      if (selected) {
        await updateMagazine(selected.id, magazineName.trim(), pdfFile ?? undefined, accessToken);
      } else if (pdfFile) {
        await createMagazine(magazineName.trim(), pdfFile, accessToken);
      }
      setSuccess(selected ? "Magazine updated successfully." : "Magazine added successfully.");
      setEditorOpen(false);
      setSelected(null);
      setPdfFile(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof MagazineApiError
        ? cause.message
        : "Unable to save this magazine.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteMagazine(deleteTarget.id, accessToken);
      setSuccess("Magazine deleted successfully.");
      setDeleteTarget(null);
      if (magazines.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof MagazineApiError
        ? cause.message
        : "Unable to delete this magazine.");
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<Magazine>[] = [
    {
      id: "magazine",
      header: "Magazine",
      cell: (magazine) => (
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileText size={18} />
          </span>
          <span className="font-medium">{magazine.magazine_name}</span>
        </div>
      ),
    },
    {
      id: "pdf",
      header: "PDF",
      cell: (magazine) => (
        <a
          href={getMagazinePdfUrl(magazine.pdf_file_url)}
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
      cell: (magazine) => (
        <time dateTime={magazine.created_at} className="text-xs text-muted">
          {formatDisplayDate(magazine.created_at)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (magazine) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEditor(magazine)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(magazine);
              setSaveError("");
            }}
            aria-label={`Delete ${magazine.magazine_name}`}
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
          <span className="sr-only">Search magazines</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search magazine names"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} /> Add magazine
        </button>
      </div>

      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}

      <AdminDataTable
        columns={columns}
        rows={magazines}
        rowKey={(magazine) => String(magazine.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading magazines..."
        emptyTitle="No magazines found"
        emptyDescription="Add a magazine edition to publish it in the website menu."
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
        title={selected ? "Edit magazine" : "Add magazine"}
        description="The edition will appear under the E-Magazine menu on the public website."
        onClose={() => setEditorOpen(false)}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Magazine name
            <input
              autoFocus
              required
              maxLength={255}
              value={magazineName}
              onChange={(event) => setMagazineName(event.target.value)}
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
              href={getMagazinePdfUrl(selected.pdf_file_url)}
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
              {saving ? "Saving..." : selected ? "Save changes" : "Upload magazine"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete magazine"
        description={deleteTarget ? `Delete “${deleteTarget.magazine_name}”? This also removes its PDF file.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : "Delete magazine"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

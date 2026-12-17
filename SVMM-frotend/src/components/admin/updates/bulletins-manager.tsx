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
  Bulletin,
  ContentApiError,
  createBulletin,
  deleteBulletin,
  getContentFileUrl,
  listBulletins,
  updateBulletin,
} from "@/services/news-events-api";

const pageSize = 10;
const maxPdfSize = 20 * 1024 * 1024;

export function BulletinsManager() {
  const { accessToken } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<Bulletin | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Bulletin | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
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
    listBulletins({ page, limit: pageSize, search: appliedSearch })
      .then(({ bulletins: result, meta }) => {
        if (!active) return;
        setBulletins(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ContentApiError ? cause.message : "Unable to load bulletins.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, refreshKey, requestKey]);

  const openEditor = (bulletin?: Bulletin) => {
    setSelected(bulletin ?? null);
    setTitle(bulletin?.title ?? "");
    setDescription(bulletin?.description ?? "");
    setPdfFile(null);
    setSaveError("");
    setSuccess("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setEditorOpen(true);
  };

  const handlePdfChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
      setSaveError("Select a PDF file for the new bulletin.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const fields = { title: title.trim(), description: description.trim() };
      if (selected) {
        await updateBulletin(selected.id, { ...fields, pdfFile: pdfFile ?? undefined }, accessToken);
      } else if (pdfFile) {
        await createBulletin({ ...fields, pdfFile }, accessToken);
      }
      setSuccess(`Bulletin ${selected ? "updated" : "created"} successfully.`);
      setEditorOpen(false);
      setSelected(null);
      setPdfFile(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof ContentApiError ? cause.message : "Unable to save this bulletin.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteBulletin(deleteTarget.id, accessToken);
      setSuccess("Bulletin deleted successfully.");
      setDeleteTarget(null);
      if (bulletins.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof ContentApiError ? cause.message : "Unable to delete this bulletin.");
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<Bulletin>[] = [
    {
      id: "bulletin",
      header: "Bulletin",
      cell: (bulletin) => (
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileText size={18} />
          </span>
          <div className="max-w-sm">
            <p className="font-medium">{bulletin.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted">{bulletin.description}</p>
          </div>
        </div>
      ),
    },
    {
      id: "pdf",
      header: "PDF",
      cell: (bulletin) => (
        <a
          href={getContentFileUrl(bulletin.pdf_file_url)}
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
      cell: (bulletin) => (
        <time dateTime={bulletin.created_at} className="text-xs text-muted">
          {formatDisplayDate(bulletin.created_at)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (bulletin) => (
        <div className="flex gap-2">
          <button type="button" onClick={() => openEditor(bulletin)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            aria-label={`Delete ${bulletin.title}`}
            onClick={() => {
              setDeleteTarget(bulletin);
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
          <span className="sr-only">Search bulletins</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} placeholder="Search bulletins by title or description" className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </label>
        <button type="button" onClick={() => openEditor()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">
          <Plus size={16} /> Add bulletin
        </button>
      </div>

      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={bulletins}
        rowKey={(bulletin) => String(bulletin.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading bulletins..."
        emptyTitle="No bulletins found"
        emptyDescription="Add a bulletin PDF to publish it on the website."
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Page {page} of {Math.max(totalPages, 1)}</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium disabled:opacity-50">
            <ChevronLeft size={14} /> Previous
          </button>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium disabled:opacity-50">
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <AdminModal
        isOpen={editorOpen}
        title={`${selected ? "Edit" : "Add"} bulletin`}
        description="Upload the bulletin PDF and add its title and description."
        onClose={() => setEditorOpen(false)}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Title
            <input autoFocus required maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium">
            Description
            <textarea required maxLength={10000} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium">
            PDF file {selected && <span className="font-normal text-muted">(optional; choose to replace)</span>}
            <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" required={!selected} onChange={handlePdfChange} className="mt-1.5 block min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary" />
            <span className="mt-1 block font-normal text-muted">PDF only, maximum 20 MB.</span>
          </label>
          {pdfFile && <p className="text-xs text-muted">Selected: {pdfFile.name}</p>}
          {selected && (
            <a href={getContentFileUrl(selected.pdf_file_url)} target="_blank" rel="noopener noreferrer" className="inline-flex text-xs font-semibold text-primary hover:underline">
              Open current PDF
            </a>
          )}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setEditorOpen(false)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : selected ? "Save changes" : "Upload bulletin"}</button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete bulletin"
        description={deleteTarget ? `Delete “${deleteTarget.title}” and its PDF? This cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : "Delete bulletin"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

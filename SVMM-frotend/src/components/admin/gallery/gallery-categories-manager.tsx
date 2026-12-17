"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  createGalleryCategory,
  deleteGalleryCategory,
  GalleryApiError,
  listGalleryCategories,
  updateGalleryCategory,
  type GalleryCategory,
} from "@/services/gallery-api";

const pageSize = 10;

export function GalleryCategoriesManager() {
  const { accessToken } = useAdminAuth();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<GalleryCategory | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryCategory | null>(null);
  const [name, setName] = useState("");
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
    listGalleryCategories({ page, limit: pageSize, search: appliedSearch })
      .then(({ categories: result, meta }) => {
        if (!active) return;
        setCategories(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof GalleryApiError ? cause.message : "Unable to load gallery categories.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, refreshKey, requestKey]);

  const openEditor = (category?: GalleryCategory) => {
    setSelected(category ?? null);
    setEditorOpen(true);
    setName(category?.name ?? "");
    setSaveError("");
    setSuccess("");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setSaveError("");
    try {
      if (selected) {
        await updateGalleryCategory(selected.id, name.trim(), accessToken);
      } else {
        await createGalleryCategory(name.trim(), accessToken);
      }
      setSuccess(selected ? "Gallery category updated successfully." : "Gallery category created successfully.");
      setEditorOpen(false);
      setSelected(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError ? cause.message : "Unable to save this category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteGalleryCategory(deleteTarget.id, accessToken);
      setSuccess("Gallery category deleted successfully.");
      setDeleteTarget(null);
      if (categories.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError ? cause.message : "Unable to delete this category.");
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<GalleryCategory>[] = [
    {
      id: "name",
      header: "Category",
      cell: (category) => <span className="font-medium">{category.name}</span>,
    },
    {
      id: "created",
      header: "Created",
      cell: (category) => (
        <time dateTime={category.created_at} className="text-xs text-muted">
          {formatDisplayDate(category.created_at)}
        </time>
      ),
    },
    {
      id: "updated",
      header: "Last updated",
      cell: (category) => (
        <time dateTime={category.updated_at} className="text-xs text-muted">
          {formatDisplayDate(category.updated_at)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (category) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEditor(category)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(category);
              setSaveError("");
            }}
            aria-label={`Delete ${category.name}`}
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
          <span className="sr-only">Search gallery categories</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search category names"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} /> Add category
        </button>
      </div>

      {!loading && error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={categories}
        rowKey={(category) => String(category.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading gallery categories..."
        emptyTitle="No gallery categories found"
        emptyDescription="Add a category to organize images in the public gallery."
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
        title={selected ? "Edit gallery category" : "Add gallery category"}
        description="Category names help visitors explore related photos."
        onClose={() => setEditorOpen(false)}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Name
            <input
              autoFocus
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
            />
          </label>
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setEditorOpen(false)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">
              {saving ? "Saving..." : selected ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete gallery category"
        description={deleteTarget ? `Delete “${deleteTarget.name}”? This action cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">The category cannot be removed while gallery photos or videos still use it.</p>
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : "Delete category"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

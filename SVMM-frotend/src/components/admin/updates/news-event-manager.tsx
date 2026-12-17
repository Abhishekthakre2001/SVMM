"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  ContentApiError,
  createEvent,
  createNews,
  deleteEvent,
  deleteNews,
  getContentFileUrl,
  listEvents,
  listNews,
  updateEvent,
  updateNews,
  type NewsEventItem,
} from "@/services/news-events-api";

type ContentKind = "news" | "events";
type ListResult = { items: NewsEventItem[]; totalPages: number };
const pageSize = 10;
const maxImages = 10;
const maxImageSize = 5 * 1024 * 1024;
const acceptedImageTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

async function loadItems(
  kind: ContentKind,
  options: { page: number; limit: number; search: string },
): Promise<ListResult> {
  if (kind === "news") {
    const result = await listNews(options);
    return { items: result.news, totalPages: result.meta.totalPages };
  }
  const result = await listEvents(options);
  return { items: result.events, totalPages: result.meta.totalPages };
}

export function NewsEventManager({ kind }: { kind: ContentKind }) {
  const { accessToken } = useAdminAuth();
  const imagePreviewUrls = useRef<string[]>([]);
  const label = kind === "news" ? "News" : "Event";
  const [items, setItems] = useState<NewsEventItem[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<NewsEventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsEventItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${page}:${appliedSearch}:${refreshKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => () => {
    imagePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    loadItems(kind, { page, limit: pageSize, search: appliedSearch })
      .then(({ items: result, totalPages: pages }) => {
        if (!active) return;
        setItems(result);
        setTotalPages(pages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ContentApiError ? cause.message : `Unable to load ${label.toLowerCase()}.`);
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [kind, page, appliedSearch, refreshKey, requestKey, label]);

  const openEditor = (item?: NewsEventItem) => {
    imagePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    imagePreviewUrls.current = [];
    setSelected(item ?? null);
    setTitle(item?.title ?? "");
    setDate(item?.date ? item.date.slice(0, 10) : "");
    setDescription(item?.description ?? "");
    setImages([]);
    setImagePreviews([]);
    setSaveError("");
    setSuccess("");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    imagePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    imagePreviewUrls.current = [];
    setImagePreviews([]);
    setImages([]);
    setEditorOpen(false);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    imagePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    imagePreviewUrls.current = [];
    setImagePreviews([]);
    setSaveError("");
    if (files.length > maxImages) {
      setImages([]);
      event.target.value = "";
      setSaveError(`Select no more than ${maxImages} images.`);
      return;
    }
    const invalidFile = files.find((file) => {
      const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      return !acceptedImageTypes[extension]
        || (file.type && acceptedImageTypes[extension] !== file.type)
        || file.size > maxImageSize;
    });
    if (invalidFile) {
      setImages([]);
      event.target.value = "";
      setSaveError("Choose valid JPG, PNG, or WebP images under 5 MB each.");
      return;
    }
    setImages(files);
    imagePreviewUrls.current = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(imagePreviewUrls.current);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    if (!selected && images.length === 0) {
      setSaveError("Select at least one image.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const fields = {
        title: title.trim(),
        description: description.trim(),
        date,
        images,
      };
      if (kind === "news") {
        if (selected) await updateNews(selected.id, fields, accessToken);
        else await createNews(fields, accessToken);
      } else if (selected) {
        await updateEvent(selected.id, fields, accessToken);
      } else {
        await createEvent(fields, accessToken);
      }
      setSuccess(`${label} ${selected ? "updated" : "created"} successfully.`);
      closeEditor();
      setSelected(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof ContentApiError
        ? cause.message
        : `Unable to save this ${label.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      if (kind === "news") await deleteNews(deleteTarget.id, accessToken);
      else await deleteEvent(deleteTarget.id, accessToken);
      setSuccess(`${label} deleted successfully.`);
      setDeleteTarget(null);
      if (items.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof ContentApiError
        ? cause.message
        : `Unable to delete this ${label.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<NewsEventItem>[] = [
    {
      id: "images",
      header: "Images",
      cell: (item) => item.images[0] ? (
        <div className="flex items-center gap-2">
          <Image
            src={getContentFileUrl(item.images[0])}
            alt=""
            width={80}
            height={56}
            unoptimized
            className="h-14 w-20 rounded-md object-cover"
          />
          <span className="text-xs text-muted">{item.images.length} image{item.images.length === 1 ? "" : "s"}</span>
        </div>
      ) : <span className="text-xs text-muted">No images</span>,
    },
    {
      id: "title",
      header: "Title",
      cell: (item) => (
        <div className="max-w-sm">
          <p className="font-medium">{item.title}</p>
          <p className="mt-1 line-clamp-2 text-xs text-muted">{item.description}</p>
        </div>
      ),
    },
    {
      id: "date",
      header: "Date",
      cell: (item) => (
        <time dateTime={item.date} className="inline-flex items-center gap-1.5 text-xs text-muted">
          <CalendarDays size={13} /> {formatDisplayDate(item.date)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (item) => (
        <div className="flex gap-2">
          <button type="button" onClick={() => openEditor(item)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            aria-label={`Delete ${item.title}`}
            onClick={() => {
              setDeleteTarget(item);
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
          <span className="sr-only">Search {label.toLowerCase()}</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder={`Search ${label.toLowerCase()} by title or description`}
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button type="button" onClick={() => openEditor()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">
          <Plus size={16} /> Add {label.toLowerCase()}
        </button>
      </div>

      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(item) => String(item.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage={`Loading ${label.toLowerCase()}...`}
        emptyTitle={`No ${label.toLowerCase()} found`}
        emptyDescription={`Add ${label.toLowerCase()} content to publish it on the website.`}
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
        title={`${selected ? "Edit" : "Add"} ${label.toLowerCase()}`}
        description={`Manage the ${label.toLowerCase()} title, date, description, and images.`}
        onClose={closeEditor}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Title
            <input required maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium">
            Date
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium">
            Description
            <textarea required maxLength={10000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium">
            Images {selected && <span className="font-normal text-muted">(optional; selecting replaces current images)</span>}
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required={!selected} onChange={handleImageChange} className="mt-1.5 block min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary" />
            <span className="mt-1 block font-normal text-muted">Up to 10 JPG, PNG, or WebP images; 5 MB each.</span>
          </label>
          {selected?.images.length ? (
            <div className="flex gap-2 overflow-x-auto">
              {selected.images.map((image, index) => (
                <Image key={image} src={getContentFileUrl(image)} alt={`${selected.title} ${index + 1}`} width={80} height={56} unoptimized className="h-14 w-20 shrink-0 rounded-md object-cover" />
              ))}
            </div>
          ) : null}
          {imagePreviews.length > 0 && (
            <div className="flex gap-2 overflow-x-auto">
              {imagePreviews.map((preview, index) => (
                <Image
                  key={preview}
                  src={preview}
                  alt={`Selected image ${index + 1} preview`}
                  width={80}
                  height={56}
                  unoptimized
                  className="h-14 w-20 shrink-0 rounded-md border border-primary/30 object-cover"
                />
              ))}
            </div>
          )}
          {images.length > 0 && <p className="text-xs text-muted">{images.length} replacement image{images.length === 1 ? "" : "s"} selected.</p>}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={closeEditor} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : selected ? "Save changes" : `Create ${label.toLowerCase()}`}</button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title={`Delete ${label.toLowerCase()}`}
        description={deleteTarget ? `Delete “${deleteTarget.title}” and its uploaded images? This cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : `Delete ${label.toLowerCase()}`}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

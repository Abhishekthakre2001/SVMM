"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  createHomeHighlight,
  deleteHomeHighlight,
  HomeHighlightApiError,
  listHomeHighlights,
  updateHomeHighlight,
  getHomeHighlightImageUrl,
  type HomeHighlight,
  type HomeHighlightImageKey,
} from "@/services/home-highlights-api";
import { highlights as bundledHighlights } from "@/constants/home-content";

const pageSize = 10;
const imageIndexes: Record<HomeHighlightImageKey, number> = {
  "hospital-1": 0,
  "hospital-2": 1,
  "hospital-3": 2,
};
const acceptedImageTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};
const maxImageSize = 5 * 1024 * 1024;

function getHighlightImage(highlight: HomeHighlight) {
  return highlight.image_url
    ? getHomeHighlightImageUrl(highlight.image_url)
    : bundledHighlights[imageIndexes[highlight.image_key]].image;
}

export function HomeHighlightsManager() {
  const { accessToken } = useAdminAuth();
  const imagePreviewUrl = useRef<string | null>(null);
  const [highlights, setHighlights] = useState<HomeHighlight[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<HomeHighlight | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HomeHighlight | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${page}:${appliedSearch}:${refreshKey}`;
  const loading = Boolean(accessToken) && loadedKey !== requestKey;
  const visibleError = accessToken
    ? error
    : "Your admin session is unavailable. Please sign in again.";

  const clearImagePreview = () => {
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
      imagePreviewUrl.current = null;
    }
  };

  useEffect(() => () => {
    if (imagePreviewUrl.current) URL.revokeObjectURL(imagePreviewUrl.current);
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
    if (!accessToken) return;

    listHomeHighlights(
      { page, limit: pageSize, search: appliedSearch },
      accessToken,
    )
      .then(({ highlights: result, meta }) => {
        if (!active) return;
        setHighlights(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof HomeHighlightApiError
              ? cause.message
              : "Unable to load homepage highlights.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, refreshKey, requestKey]);

  const openEditor = (highlight?: HomeHighlight) => {
    clearImagePreview();
    setSelected(highlight ?? null);
    setTitle(highlight?.title ?? "");
    setDescription(highlight?.description ?? "");
    setImageFile(null);
    setImagePreview("");
    setSaveError("");
    setSuccess("");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (saving) return;
    clearImagePreview();
    setImageFile(null);
    setImagePreview("");
    setEditorOpen(false);
    setSelected(null);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    clearImagePreview();
    setImageFile(null);
    setImagePreview("");
    setSaveError("");
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (
      !acceptedImageTypes[extension]
      || (file.type && acceptedImageTypes[extension] !== file.type)
      || file.size > maxImageSize
    ) {
      event.target.value = "";
      setSaveError("Choose a valid JPG, PNG, or WebP image under 5 MB.");
      return;
    }

    imagePreviewUrl.current = URL.createObjectURL(file);
    setImageFile(file);
    setImagePreview(imagePreviewUrl.current);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) {
      setSaveError("Your admin session is unavailable. Please sign in again.");
      return;
    }
    if (!selected && !imageFile) {
      setSaveError("Choose an image for this homepage highlight.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const fields = {
        title: title.trim(),
        description: description.trim(),
        ...(imageFile ? { image: imageFile } : {}),
      };
      if (selected) {
        await updateHomeHighlight(selected.id, fields, accessToken);
      } else if (imageFile) {
        await createHomeHighlight({ ...fields, image: imageFile }, accessToken);
      }
      setSuccess(`Homepage highlight ${selected ? "updated" : "created"} successfully.`);
      clearImagePreview();
      setImageFile(null);
      setImagePreview("");
      setEditorOpen(false);
      setSelected(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(
        cause instanceof HomeHighlightApiError
          ? cause.message
          : "Unable to save this homepage highlight.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) {
      setSaveError("Your admin session is unavailable. Please sign in again.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await deleteHomeHighlight(deleteTarget.id, accessToken);
      setSuccess("Homepage highlight deleted successfully.");
      setDeleteTarget(null);
      if (highlights.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(
        cause instanceof HomeHighlightApiError
          ? cause.message
          : "Unable to delete this homepage highlight.",
      );
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<HomeHighlight>[] = [
    {
      id: "title",
      header: "Title",
      cell: (highlight) => (
        <p className="max-w-xs font-medium">{highlight.title}</p>
      ),
    },
    {
      id: "image",
      header: "Image",
      cell: (highlight) => {
        const image = getHighlightImage(highlight);
        return (
          <Image
            src={image}
            alt=""
            width={96}
            height={64}
            unoptimized={typeof image === "string"}
            className="h-16 w-24 rounded-md object-cover"
          />
        );
      },
    },
    {
      id: "description",
      header: "Short description",
      cell: (highlight) => (
        <p className="max-w-xl text-xs leading-5 text-muted">
          {highlight.description}
        </p>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (highlight) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEditor(highlight)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            aria-label={`Delete ${highlight.title}`}
            onClick={() => {
              setDeleteTarget(highlight);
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
  const editorImage = imagePreview
    || (selected && !imageFile ? getHighlightImage(selected) : "");

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search homepage highlights</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search by title or description"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} /> Add highlight
        </button>
      </div>

      {!loading && visibleError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {visibleError}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          {success}
        </p>
      )}
      <AdminDataTable
        columns={columns}
        rows={highlights}
        rowKey={(highlight) => String(highlight.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading homepage highlights..."
        emptyTitle="No homepage highlights found"
        emptyDescription="Add a highlight to display it in the homepage carousel."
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
        title={`${selected ? "Edit" : "Add"} homepage highlight`}
        description="Update the image, title, and short description shown in the homepage carousel."
        onClose={closeEditor}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Title
            <input
              required
              minLength={2}
              maxLength={180}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
            />
          </label>
          <label className="block text-xs font-medium">
            Short description
            <textarea
              required
              minLength={2}
              maxLength={500}
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary"
            />
            <span className="mt-1 block text-right font-normal text-muted">
              {description.length}/500
            </span>
          </label>
          <label className="block text-xs font-medium">
            Image
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              required={!selected}
              onChange={handleImageChange}
              className="mt-1.5 block min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
            />
            <span className="mt-1 block font-normal text-muted">
              JPG, PNG, or WebP; maximum 5 MB.{" "}
              {selected
                ? "Leave empty to keep the current image."
                : "An image is required for new highlights."}
            </span>
          </label>
          {editorImage && (
            <Image
              src={editorImage}
              alt={imagePreview ? "Selected highlight image preview" : `${selected?.title} current image`}
              width={320}
              height={180}
              unoptimized={Boolean(imagePreview || selected?.image_url)}
              className="h-40 w-full rounded-lg object-cover"
            />
          )}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={closeEditor}
              className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : selected ? "Save changes" : "Create highlight"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete homepage highlight"
        description={
          deleteTarget
            ? `Delete “${deleteTarget.title}” from the homepage carousel? This cannot be undone.`
            : undefined
        }
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDeleteTarget(null)}
              className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleDelete()}
              className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Deleting..." : "Delete highlight"}
            </button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

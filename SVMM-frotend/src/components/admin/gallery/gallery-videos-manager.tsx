"use client";

import Image from "next/image";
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
  createGalleryVideo,
  deleteGalleryVideo,
  GalleryApiError,
  getYoutubeVideoId,
  listAllGalleryCategories,
  listGalleryVideos,
  updateGalleryVideo,
  type GalleryCategory,
  type GalleryVideo,
} from "@/services/gallery-api";

const pageSize = 10;

export function GalleryVideosManager() {
  const { accessToken } = useAdminAuth();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<GalleryVideo | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryVideo | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [formCategoryId, setFormCategoryId] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${page}:${appliedSearch}:${categoryId}:${refreshKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    listAllGalleryCategories()
      .then((result) => {
        if (active) {
          setCategories(result);
          setCategoryError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setCategoryError(cause instanceof GalleryApiError
            ? cause.message
            : "Unable to load gallery categories.");
        }
      });
    return () => {
      active = false;
    };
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
    listGalleryVideos({
      page,
      limit: pageSize,
      search: appliedSearch,
      categoryId,
    })
      .then(({ videos: result, meta }) => {
        if (!active) return;
        setVideos(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof GalleryApiError
            ? cause.message
            : "Unable to load gallery videos.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [page, appliedSearch, categoryId, refreshKey, requestKey]);

  const openEditor = (video?: GalleryVideo) => {
    setSelected(video ?? null);
    setTitle(video?.title ?? "");
    setDescription(video?.description ?? "");
    setFormCategoryId(String(video?.category_id ?? categories[0]?.id ?? ""));
    setEmbedCode(video?.embed_url ?? "");
    setSaveError("");
    setSuccess("");
    setEditorOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setSaveError("");
    try {
      const fields = {
        categoryId: formCategoryId,
        title: title.trim(),
        description: description.trim(),
        embedCode: embedCode.trim(),
      };
      if (selected) {
        await updateGalleryVideo(selected.id, fields, accessToken);
      } else {
        await createGalleryVideo(fields, accessToken);
      }
      setSuccess(selected ? "Gallery video updated successfully." : "Gallery video added successfully.");
      setEditorOpen(false);
      setSelected(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError
        ? cause.message
        : "Unable to save this gallery video.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteGalleryVideo(deleteTarget.id, accessToken);
      setSuccess("Gallery video deleted successfully.");
      setDeleteTarget(null);
      if (videos.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError
        ? cause.message
        : "Unable to delete this gallery video.");
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<GalleryVideo>[] = [
    {
      id: "video",
      header: "Video",
      cell: (video) => {
        const videoId = getYoutubeVideoId(video.embed_url);
        return (
          <div className="flex min-w-56 items-center gap-3">
            {videoId ? (
              <Image
                src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                alt=""
                width={112}
                height={63}
                unoptimized
                className="h-14 w-24 rounded-md object-cover"
              />
            ) : (
              <div className="h-14 w-24 rounded-md bg-background" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-medium">{video.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted">
                {video.description || "No description"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: "category",
      header: "Category",
      cell: (video) => video.category_name,
    },
    {
      id: "created",
      header: "Created",
      cell: (video) => (
        <time dateTime={video.created_at} className="text-xs text-muted">
          {formatDisplayDate(video.created_at)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (video) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEditor(video)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(video);
              setSaveError("");
            }}
            aria-label={`Delete ${video.title}`}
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
          <span className="sr-only">Search gallery videos</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search videos"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="sr-only" htmlFor="gallery-video-filter">Filter by category</label>
        <select
          id="gallery-video-filter"
          value={categoryId}
          onChange={(event) => {
            setPage(1);
            setCategoryId(event.target.value);
          }}
          className="min-h-10 rounded-lg border border-border bg-background px-3 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => openEditor()}
          disabled={!categories.length}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          <Plus size={16} /> Add video
        </button>
      </div>

      {categoryError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{categoryError}</p>}
      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}

      <AdminDataTable
        columns={columns}
        rows={videos}
        rowKey={(video) => String(video.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading gallery videos..."
        emptyTitle="No gallery videos found"
        emptyDescription="Add a YouTube video to display it in the public video gallery."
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
        title={selected ? "Edit gallery video" : "Add gallery video"}
        description="Paste a YouTube embed URL or the iframe embed code from YouTube."
        onClose={() => setEditorOpen(false)}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium">
            Category
            <select
              required
              value={formCategoryId}
              onChange={(event) => setFormCategoryId(event.target.value)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal"
            >
              <option value="" disabled>Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium">
            Video title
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
            Description <span className="font-normal text-muted">(optional)</span>
            <textarea
              maxLength={2000}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary"
            />
          </label>
          <label className="block text-xs font-medium">
            YouTube embed code or URL
            <textarea
              required
              maxLength={2000}
              rows={4}
              value={embedCode}
              onChange={(event) => setEmbedCode(event.target.value)}
              placeholder={'<iframe src="https://www.youtube.com/embed/VIDEO_ID" ...></iframe>'}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs font-normal outline-none focus:border-primary"
            />
            <span className="mt-1 block font-normal text-muted">
              Only secure YouTube embed links are accepted.
            </span>
          </label>
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setEditorOpen(false)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving || !categories.length} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">
              {saving ? "Saving..." : selected ? "Save changes" : "Add video"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete gallery video"
        description={deleteTarget ? `Delete “${deleteTarget.title}”? This action cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : "Delete video"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

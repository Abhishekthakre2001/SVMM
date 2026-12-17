"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  createGalleryImage,
  deleteGalleryImage,
  GalleryApiError,
  getGalleryImageUrl,
  listAllGalleryCategories,
  listGalleryImages,
  updateGalleryImage,
  type GalleryCategory,
  type GalleryImage,
} from "@/services/gallery-api";

const pageSize = 12;
const maximumImageSize = 5 * 1024 * 1024;
const allowedExtensions = new Set(["jpg", "jpeg", "png", "webp"]);
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function validateImage(file: File): string {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.type)) {
    return "Choose a JPG, JPEG, PNG, or WEBP image.";
  }
  if (file.size > maximumImageSize) return "The image must be 5 MB or smaller.";
  return "";
}

export function GalleryImagesManager() {
  const { accessToken } = useAdminAuth();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [categoriesLoadedKey, setCategoriesLoadedKey] = useState("");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);
  const [title, setTitle] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const previewUrlRef = useRef("");
  const [fileError, setFileError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const requestKey = `${page}:${appliedSearch}:${categoryId}:${refreshKey}`;
  const loading = loadedKey !== requestKey;
  const categoriesLoading = categoriesLoadedKey !== String(refreshKey);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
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
    listAllGalleryCategories()
      .then((result) => {
        if (active) {
          setCategories(result);
          setCategoryError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setCategoryError(cause instanceof GalleryApiError ? cause.message : "Unable to load gallery categories.");
        }
      })
      .finally(() => {
        if (active) setCategoriesLoadedKey(String(refreshKey));
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;
    listGalleryImages({
      page,
      limit: pageSize,
      search: appliedSearch,
      categoryId,
    })
      .then(({ images: result, meta }) => {
        if (!active) return;
        setImages(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof GalleryApiError ? cause.message : "Unable to load gallery images.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [page, appliedSearch, categoryId, refreshKey, requestKey]);

  const openEditor = (image?: GalleryImage) => {
    setSelected(image ?? null);
    setTitle(image?.ititle ?? "");
    setFormCategory(String(image?.category_id ?? categories[0]?.id ?? ""));
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setPreviewUrl("");
    setFile(null);
    setFileError("");
    setSaveError("");
    setSuccess("");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setPreviewUrl("");
    setFile(null);
    setFileError("");
    setEditorOpen(false);
  };

  const handleFileChange = (nextFile: File | null) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = nextFile ? URL.createObjectURL(nextFile) : "";
    setPreviewUrl(previewUrlRef.current);
    setFile(nextFile);
    setFileError(nextFile ? validateImage(nextFile) : "");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    if (!formCategory) {
      setSaveError("Create a gallery category before adding an image.");
      return;
    }
    if (!selected && !file) {
      setFileError("Choose an image to upload.");
      return;
    }
    if (file && validateImage(file)) {
      setFileError(validateImage(file));
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      if (selected) {
        await updateGalleryImage(
          selected.id,
          { categoryId: formCategory, title: title.trim(), image: file ?? undefined },
          accessToken,
        );
      } else if (file) {
        await createGalleryImage(
          { categoryId: formCategory, title: title.trim(), image: file },
          accessToken,
        );
      }
      setSuccess(selected ? "Gallery image updated successfully." : "Gallery image uploaded successfully.");
      closeEditor();
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError ? cause.message : "Unable to save this image.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setSaving(true);
    setSaveError("");
    try {
      await deleteGalleryImage(deleteTarget.id, accessToken);
      setSuccess("Gallery image deleted successfully.");
      setDeleteTarget(null);
      if (images.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof GalleryApiError ? cause.message : "Unable to delete this image.");
    } finally {
      setSaving(false);
    }
  };

  const columns: AdminTableColumn<GalleryImage>[] = [
    {
      id: "image",
      header: "Image",
      cell: (image) => (
        <div className="flex items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-background">
            <Image src={getGalleryImageUrl(image.image)} alt="" fill unoptimized className="object-cover" />
          </div>
          <span className="max-w-56 truncate font-medium">{image.ititle}</span>
        </div>
      ),
    },
    { id: "category", header: "Category", cell: (image) => image.category_name },
    {
      id: "updated",
      header: "Added",
      cell: (image) => <time dateTime={image.created_at} className="text-xs text-muted">{formatDisplayDate(image.created_at)}</time>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (image) => (
        <div className="flex gap-2">
          <button type="button" onClick={() => openEditor(image)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(image);
              setSaveError("");
              setSuccess("");
            }}
            aria-label={`Delete ${image.ititle}`}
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
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 lg:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search gallery images</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={100}
            placeholder="Search image titles"
            className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select
            value={categoryId}
            onChange={(event) => {
              setPage(1);
              setCategoryId(event.target.value);
            }}
            className="min-h-10 w-full min-w-44 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <button type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`grid size-8 place-items-center rounded-md ${view === "grid" ? "bg-primary text-white" : "text-muted hover:bg-background"}`}><LayoutGrid size={15} /></button>
          <button type="button" aria-label="Table view" aria-pressed={view === "table"} onClick={() => setView("table")} className={`grid size-8 place-items-center rounded-md ${view === "table" ? "bg-primary text-white" : "text-muted hover:bg-background"}`}><List size={15} /></button>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          disabled={categoriesLoading || !categories.length}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} /> Add image
        </button>
      </div>

      {categoryError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{categoryError}</p>}
      {categoriesLoading && (
        <p role="status" className="rounded-lg bg-background px-4 py-3 text-sm text-muted">
          Loading gallery categories...
        </p>
      )}
      {!categoriesLoading && !categories.length && !categoryError && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Create a category before adding images. <Link href="/admin/gallery-categories" className="font-semibold underline">Manage categories</Link>
        </p>
      )}
      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}

      {view === "table" ? (
        <AdminDataTable
          columns={columns}
          rows={images}
          rowKey={(image) => String(image.id)}
          rowNumberStart={(page - 1) * pageSize + 1}
          loading={loading}
          loadingMessage="Loading gallery images..."
          emptyTitle="No gallery images found"
          emptyDescription="Add images to share hospital events, facilities, and community initiatives."
        />
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-4">
          {loading ? (
            <p role="status" className="py-12 text-center text-sm text-muted">Loading gallery images...</p>
          ) : images.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {images.map((image) => (
                <article key={image.id} className="overflow-hidden rounded-xl border border-border bg-background">
                  <div className="relative aspect-[4/3] bg-border">
                    <Image src={getGalleryImageUrl(image.image)} alt={image.ititle} fill unoptimized className="object-cover" />
                  </div>
                  <div className="flex items-start justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-foreground">{image.ititle}</h3>
                      <p className="mt-1 truncate text-xs text-muted">{image.category_name}</p>
                      <time dateTime={image.created_at} className="mt-1 block text-[11px] text-muted">{formatDisplayDate(image.created_at)}</time>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" onClick={() => openEditor(image)} aria-label={`Edit ${image.ititle}`} className="grid size-8 place-items-center rounded-lg border border-border text-muted hover:text-primary"><Pencil size={14} /></button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(image);
                          setSaveError("");
                          setSuccess("");
                        }}
                        aria-label={`Delete ${image.ititle}`}
                        className="grid size-8 place-items-center rounded-lg border border-border text-muted hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <Images className="mx-auto text-muted" size={24} />
              <h3 className="mt-3 text-sm font-semibold text-foreground">No gallery images found</h3>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-muted">Add images to share hospital events, facilities, and community initiatives.</p>
            </div>
          )}
        </div>
      )}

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
        title={selected ? "Edit gallery image" : "Add gallery image"}
        description="Use a clear title and select the category where visitors will find this image."
        onClose={closeEditor}
        closeDisabled={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium text-foreground">
            Image title
            <input required minLength={2} maxLength={150} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium text-foreground">
            Category
            <select required value={formCategory} onChange={(event) => setFormCategory(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary">
              <option value="" disabled>Select a category</option>
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
          </label>
          {(selected || previewUrl) && (
            <div className="relative aspect-video overflow-hidden rounded-lg bg-background">
              <Image
                src={previewUrl || getGalleryImageUrl(selected?.image ?? "")}
                alt={title || "Gallery image preview"}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <label className="block text-xs font-medium text-foreground">
            {selected ? "Replace image (optional)" : "Image"}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              required={!selected}
              onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
              className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-background file:px-3 file:text-xs file:font-semibold file:text-foreground"
            />
            <span className="mt-1 block text-[11px] font-normal text-muted">JPG, JPEG, PNG or WEBP; maximum 5 MB.</span>
          </label>
          {fileError && <p role="alert" className="text-sm text-red-700">{fileError}</p>}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={closeEditor} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving || Boolean(fileError)} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : selected ? "Save changes" : "Upload image"}</button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete gallery image"
        description={deleteTarget ? `Delete “${deleteTarget.ititle}”? This action cannot be undone.` : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={saving}
      >
        <div className="space-y-4">
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={saving} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Deleting..." : "Delete image"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

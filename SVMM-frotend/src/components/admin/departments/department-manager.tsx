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
  createDepartment,
  DepartmentApiError,
  deleteDepartment,
  listDepartments,
  updateDepartment,
  type Department,
} from "@/services/department-api";

const pageSize = 10;

function isActive(department: Department) {
  return department.is_active === true || department.is_active === 1;
}

export function DepartmentManager() {
  const { accessToken } = useAdminAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState<"" | "0" | "1">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<Department | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const requestKey = `${page}:${appliedSearch}:${status}:${refreshKey}`;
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
    listDepartments({
      page,
      limit: pageSize,
      search: appliedSearch,
      isActive: status,
    }, accessToken)
      .then(({ departments: result, meta }) => {
        if (!active) return;
        setDepartments(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof DepartmentApiError ? cause.message : "Unable to load departments.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [accessToken, page, appliedSearch, status, refreshKey, requestKey]);

  const openEditor = (department?: Department) => {
    setSelected(department ?? null);
    setName(department?.department ?? "");
    setSaveError("");
    setEditorOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setSaveError("");
    try {
      if (selected) {
        await updateDepartment(selected.id, { department: name.trim() }, accessToken);
      } else {
        await createDepartment(name.trim(), accessToken);
      }
      setSuccess(selected ? "Department updated successfully." : "Department created successfully.");
      setEditorOpen(false);
      setSelected(null);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof DepartmentApiError ? cause.message : "Unable to save this department.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (department: Department) => {
    if (!accessToken) return;
    setSuccess("");
    setError("");
    try {
      await updateDepartment(department.id, { is_active: !isActive(department) }, accessToken);
      setSuccess(`Department ${isActive(department) ? "deactivated" : "activated"} successfully.`);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setError(cause instanceof DepartmentApiError ? cause.message : "Unable to update department status.");
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteDepartment(deleteTarget.id, accessToken);
      setSuccess(`Department "${deleteTarget.department}" deleted successfully.`);
      setDeleteTarget(null);
      if (departments.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setDeleteError(
        cause instanceof DepartmentApiError
          ? cause.message
          : "Unable to delete this department.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns: AdminTableColumn<Department>[] = [
    { id: "department", header: "Department", cell: (item) => <span className="font-medium">{item.department}</span> },
    {
      id: "status",
      header: "Status",
      cell: (item) => (
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${isActive(item) ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}>
          {isActive(item) ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      id: "created",
      header: "Created",
      cell: (item) => <time dateTime={item.created_at} className="text-xs text-muted">{formatDisplayDate(item.created_at)}</time>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (item) => (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => openEditor(item)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            <Pencil size={13} /> Edit
          </button>
          <button type="button" onClick={() => void toggleStatus(item)} className="min-h-9 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            {isActive(item) ? "Deactivate" : "Activate"}
          </button>
          <button type="button" onClick={() => { setDeleteTarget(item); setDeleteError(""); setSuccess(""); }} aria-label={`Delete ${item.department}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search departments</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} placeholder="Search departments" className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </label>
        <label>
          <span className="sr-only">Filter departments by status</span>
          <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value as "" | "0" | "1"); }} className="min-h-10 min-w-36 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary">
            <option value="">All statuses</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </label>
        <button type="button" onClick={() => openEditor()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">
          <Plus size={16} /> Add department
        </button>
      </div>

      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={departments}
        rowKey={(item) => String(item.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading departments..."
        emptyTitle="No departments found"
        emptyDescription="Add a department to organize doctors and publish the directory."
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Page {page} of {Math.max(totalPages, 1)}</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs disabled:opacity-50"><ChevronLeft size={14} /> Previous</button>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs disabled:opacity-50">Next <ChevronRight size={14} /></button>
        </div>
      </div>
      <AdminModal isOpen={editorOpen} title={selected ? "Edit department" : "Add department"} onClose={() => { setEditorOpen(false); setSelected(null); setName(""); }} closeDisabled={saving}>
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium text-foreground">
            Department name
            <input required minLength={2} maxLength={150} value={name} onChange={(event) => setName(event.target.value)} autoFocus className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={() => { setEditorOpen(false); setSelected(null); setName(""); }} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : selected ? "Save changes" : "Add department"}</button>
          </div>
        </form>
      </AdminModal>
      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete department"
        description={deleteTarget
          ? `Delete "${deleteTarget.department}"? Departments assigned to doctors cannot be deleted.`
          : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={deleting}
      >
        <div className="space-y-4">
          {deleteError && <p role="alert" className="text-sm text-red-700">{deleteError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={deleting} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{deleting ? "Deleting..." : "Delete department"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, UserRound } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { formatDisplayDate } from "@/utils/date";
import { AdminModal } from "@/components/admin/common/modal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/tables/data-table";
import {
  DepartmentApiError,
  listAllDepartments,
  type Department,
} from "@/services/department-api";
import {
  createDoctor,
  deleteDoctor,
  DoctorApiError,
  getDoctorProfileImageUrl,
  listDoctors,
  updateDoctor,
  type Doctor,
} from "@/services/doctor-api";

const pageSize = 10;
const maximumImageSize = 5 * 1024 * 1024;
const allowedExtensions = new Set(["jpg", "jpeg", "png", "webp"]);
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function isActive(doctor: Doctor) {
  return doctor.is_active === true || doctor.is_active === 1;
}

function validateImage(file: File): string {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.type)) {
    return "Choose a JPG, JPEG, PNG, or WEBP image.";
  }
  if (file.size > maximumImageSize) return "The image must be 5 MB or smaller.";
  return "";
}

export function DoctorManager() {
  const { accessToken } = useAdminAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentError, setDepartmentError] = useState("");
  const [departmentLoaded, setDepartmentLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState<"" | "0" | "1">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<Doctor | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [formDepartment, setFormDepartment] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [degree, setDegree] = useState("");
  const [active, setActive] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Doctor | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const activeDepartments = departments.filter(
    (item) => item.is_active === true || item.is_active === 1,
  );
  const requestKey = `${page}:${appliedSearch}:${departmentId}:${status}:${refreshKey}`;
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
    let activeRequest = true;
    listAllDepartments(accessToken)
      .then((result) => {
        if (activeRequest) {
          setDepartments(result);
          setDepartmentError("");
        }
      })
      .catch((cause: unknown) => {
        if (activeRequest) {
          setDepartmentError(cause instanceof DepartmentApiError ? cause.message : "Unable to load departments.");
        }
      })
      .finally(() => {
        if (activeRequest) setDepartmentLoaded(true);
      });
    return () => {
      activeRequest = false;
    };
  }, [accessToken, refreshKey]);

  useEffect(() => {
    if (!accessToken) return;
    let activeRequest = true;
    listDoctors({
      page,
      limit: pageSize,
      search: appliedSearch,
      departmentId,
      isActive: status,
    }, accessToken)
      .then(({ doctors: result, meta }) => {
        if (!activeRequest) return;
        setDoctors(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (activeRequest) {
          setError(cause instanceof DoctorApiError ? cause.message : "Unable to load doctors.");
        }
      })
      .finally(() => {
        if (activeRequest) setLoadedKey(requestKey);
      });
    return () => {
      activeRequest = false;
    };
  }, [accessToken, page, appliedSearch, departmentId, status, refreshKey, requestKey]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const openEditor = (doctor?: Doctor) => {
    setSelected(doctor ?? null);
    setFormDepartment(
      doctor && activeDepartments.some((item) => String(item.id) === String(doctor.department_id))
        ? String(doctor.department_id)
        : "",
    );
    setDoctorName(doctor?.doctorname ?? "");
    setDegree(doctor?.degree ?? "");
    setActive(doctor ? isActive(doctor) : true);
    setFile(null);
    setPreviewUrl("");
    setFileError("");
    setSaveError("");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setSelected(null);
    setFile(null);
    setPreviewUrl("");
  };

  const handleFileChange = (nextFile: File | null) => {
    setPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : "");
    setFile(nextFile);
    setFileError(nextFile ? validateImage(nextFile) : "");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    if (!formDepartment) {
      setSaveError("Choose an active department before saving this doctor.");
      return;
    }
    if (file && validateImage(file)) {
      setFileError(validateImage(file));
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const fields = {
        department_id: formDepartment,
        doctorname: doctorName.trim(),
        degree: degree.trim(),
      };
      if (selected) {
        await updateDoctor(selected.id, { ...fields, is_active: active, profileImage: file ?? undefined }, accessToken);
      } else {
        await createDoctor({ ...fields, profileImage: file ?? undefined }, accessToken);
      }
      setSuccess(selected ? "Doctor updated successfully." : "Doctor created successfully.");
      closeEditor();
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setSaveError(cause instanceof DoctorApiError ? cause.message : "Unable to save this doctor.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (doctor: Doctor) => {
    if (!accessToken) return;
    setError("");
    setSuccess("");
    try {
      await updateDoctor(doctor.id, {
        department_id: String(doctor.department_id),
        doctorname: doctor.doctorname,
        degree: doctor.degree,
        is_active: !isActive(doctor),
      }, accessToken);
      setSuccess(`Doctor ${isActive(doctor) ? "deactivated" : "activated"} successfully.`);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setError(cause instanceof DoctorApiError ? cause.message : "Unable to update doctor status.");
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteDoctor(deleteTarget.id, accessToken);
      setSuccess(`Doctor "${deleteTarget.doctorname}" deleted successfully.`);
      setDeleteTarget(null);
      if (doctors.length === 1 && page > 1) setPage((current) => current - 1);
      setRefreshKey((current) => current + 1);
    } catch (cause) {
      setDeleteError(cause instanceof DoctorApiError ? cause.message : "Unable to delete this doctor.");
    } finally {
      setDeleting(false);
    }
  };

  const columns: AdminTableColumn<Doctor>[] = [
    {
      id: "doctor",
      header: "Doctor",
      cell: (doctor) => (
        <div className="flex items-center gap-3">
          <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-orange-50 text-primary">
            {doctor.profile_image
              ? <Image src={getDoctorProfileImageUrl(doctor.profile_image)} alt="" fill unoptimized className="object-cover" />
              : <UserRound size={23} />}
          </div>
          <span className="font-medium">{doctor.doctorname}</span>
        </div>
      ),
    },
    { id: "degree", header: "Degree", cell: (doctor) => doctor.degree },
    { id: "department", header: "Department", cell: (doctor) => doctor.department },
    {
      id: "status",
      header: "Status",
      cell: (doctor) => (
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${isActive(doctor) ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}>
          {isActive(doctor) ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      id: "created",
      header: "Created",
      cell: (doctor) => <time dateTime={doctor.created_at} className="text-xs text-muted">{formatDisplayDate(doctor.created_at)}</time>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (doctor) => (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => openEditor(doctor)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            <Pencil size={13} /> Edit
          </button>
          <button type="button" onClick={() => void toggleStatus(doctor)} className="min-h-9 rounded-lg border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary">
            {isActive(doctor) ? "Deactivate" : "Activate"}
          </button>
          <button type="button" onClick={() => { setDeleteTarget(doctor); setDeleteError(""); setSuccess(""); }} aria-label={`Delete ${doctor.doctorname}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 xl:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search doctors</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} placeholder="Search name or degree" className="min-h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </label>
        <label>
          <span className="sr-only">Filter doctors by department</span>
          <select value={departmentId} onChange={(event) => { setPage(1); setDepartmentId(event.target.value); }} className="min-h-10 min-w-44 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary">
            <option value="">All departments</option>
            {departments.map((item) => <option key={item.id} value={String(item.id)}>{item.department}{item.is_active === true || item.is_active === 1 ? "" : " (Inactive)"}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter doctors by status</span>
          <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value as "" | "0" | "1"); }} className="min-h-10 min-w-36 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary">
            <option value="">All statuses</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </label>
        <button type="button" onClick={() => openEditor()} disabled={!departmentLoaded || !activeDepartments.length} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50">
          <Plus size={16} /> Add doctor
        </button>
      </div>

      {departmentError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{departmentError}</p>}
      {departmentLoaded && !departmentError && !activeDepartments.length && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Create or activate a department before adding doctors. <Link href="/admin/departments" className="font-semibold underline">Manage departments</Link>
        </p>
      )}
      {!loading && error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
      <AdminDataTable
        columns={columns}
        rows={doctors}
        rowKey={(doctor) => String(doctor.id)}
        rowNumberStart={(page - 1) * pageSize + 1}
        loading={loading}
        loadingMessage="Loading doctors..."
        emptyTitle="No doctors found"
        emptyDescription="Add a doctor and assign them to an active department."
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Page {page} of {Math.max(totalPages, 1)}</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs disabled:opacity-50"><ChevronLeft size={14} /> Previous</button>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs disabled:opacity-50">Next <ChevronRight size={14} /></button>
        </div>
      </div>
      <AdminModal isOpen={editorOpen} title={selected ? "Edit doctor" : "Add doctor"} description="Assign the doctor to an active department and provide their qualifications." onClose={closeEditor} closeDisabled={saving}>
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-xs font-medium text-foreground">
            Department
            <select required value={formDepartment} onChange={(event) => setFormDepartment(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary">
              <option value="" disabled>Select an active department</option>
              {activeDepartments.map((item) => <option key={item.id} value={String(item.id)}>{item.department}</option>)}
            </select>
          </label>
          <label className="block text-xs font-medium text-foreground">
            Doctor name
            <input required minLength={2} maxLength={150} value={doctorName} onChange={(event) => setDoctorName(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium text-foreground">
            Degree / qualifications
            <input required maxLength={150} value={degree} onChange={(event) => setDegree(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <div className="flex items-center gap-4">
            <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-orange-50 text-primary">
              {previewUrl || selected?.profile_image
                ? <Image src={previewUrl || getDoctorProfileImageUrl(selected?.profile_image ?? null)} alt="Doctor profile preview" fill unoptimized className="object-cover" />
                : <UserRound size={32} />}
            </div>
            <label className="block min-w-0 flex-1 text-xs font-medium text-foreground">
              {selected ? "Replace profile image (optional)" : "Profile image (optional)"}
              <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)} className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-background file:px-3 file:text-xs file:font-semibold file:text-foreground" />
              <span className="mt-1 block font-normal text-muted">JPG, JPEG, PNG or WEBP; maximum 5 MB.</span>
            </label>
          </div>
          {fileError && <p role="alert" className="text-sm text-red-700">{fileError}</p>}
          {selected && (
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
              Active on the public department directory
            </label>
          )}
          {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={saving} onClick={closeEditor} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving || Boolean(fileError) || !activeDepartments.length} className="min-h-10 rounded-lg bg-primary px-4 text-xs font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : selected ? "Save changes" : "Add doctor"}</button>
          </div>
        </form>
      </AdminModal>
      <AdminModal
        isOpen={deleteTarget !== null}
        title="Delete doctor"
        description={deleteTarget
          ? `Delete "${deleteTarget.doctorname}" from ${deleteTarget.department}? This also removes the stored profile image.`
          : undefined}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={deleting}
      >
        <div className="space-y-4">
          {deleteError && <p role="alert" className="text-sm text-red-700">{deleteError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="min-h-10 rounded-lg border border-border px-4 text-xs font-semibold disabled:opacity-50">Cancel</button>
            <button type="button" disabled={deleting} onClick={() => void handleDelete()} className="min-h-10 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60">{deleting ? "Deleting..." : "Delete doctor"}</button>
          </div>
        </div>
      </AdminModal>
    </section>
  );
}

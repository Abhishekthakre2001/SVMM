"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BookOpenCheck,
  Building2,
  CalendarDays,
  FileText,
  FolderOpen,
  HeartPulse,
  Images,
  Inbox,
  Newspaper,
  Sparkles,
  Stethoscope,
  UsersRound,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import {
  AdminDashboardApiError,
  getAdminDashboardCounts,
  type AdminDashboardCounts,
} from "@/services/admin-dashboard-api";

const cards: {
  key: keyof AdminDashboardCounts;
  title: string;
  href: string;
  icon: LucideIcon;
}[] = [
  // { key: "users", title: "User accounts", href: "/admin/users", icon: UsersRound },
  { key: "departments", title: "Departments", href: "/admin/departments", icon: Building2 },
  { key: "doctors", title: "Doctors", href: "/admin/doctors", icon: Stethoscope },
  { key: "highlights", title: "Homepage highlights", href: "/admin/highlights", icon: Sparkles },
  { key: "news", title: "News", href: "/admin/news", icon: Newspaper },
  { key: "events", title: "Events", href: "/admin/events", icon: CalendarDays },
  { key: "bulletins", title: "Bulletins", href: "/admin/bulletins", icon: FileText },
  { key: "magazines", title: "Magazines", href: "/admin/magazines", icon: BookOpenCheck },
  { key: "auditReports", title: "Audit reports", href: "/admin/audit-reports", icon: FileText },
  { key: "annualReports", title: "Annual reports", href: "/admin/annual-reports", icon: BookOpenCheck },
  { key: "galleryImages", title: "Gallery images", href: "/admin/gallery", icon: Images },
  { key: "galleryCategories", title: "Gallery categories", href: "/admin/gallery-categories", icon: FolderOpen },
  { key: "galleryVideos", title: "Gallery videos", href: "/admin/gallery-videos", icon: Video },
  { key: "inquiries", title: "Contact inquiries", href: "/admin/inquiries", icon: Inbox },
  {
    key: "shivBhaveJeevanSeva",
    title: "Shiv Bhave Jeevan Seva",
    href: "/admin/shiv_bhave_jeevan_seva",
    icon: HeartPulse,
  },
];

function LoadingCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {cards.map(({ key }) => (
        <div
          key={key}
          aria-hidden="true"
          className="h-44 animate-pulse rounded-2xl border border-border bg-surface"
        />
      ))}
    </div>
  );
}

export function DashboardOverview() {
  const { accessToken, status } = useAdminAuth();
  const [counts, setCounts] = useState<AdminDashboardCounts | null>(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const requestKey = `${accessToken ?? "no-session"}:${refreshKey}`;
  const loading = status === "loading" || Boolean(accessToken && loadedKey !== requestKey);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    getAdminDashboardCounts(accessToken)
      .then((result) => {
        if (!active) return;
        setCounts(result);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof AdminDashboardApiError
              ? cause.message
              : "Unable to load dashboard counts.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [accessToken, requestKey]);

  const totalRecords = counts
    ? Object.values(counts).reduce((total, count) => total + count, 0)
    : 0;

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-secondary-dark via-secondary to-[#3866C9] px-6 py-7 text-white shadow-[0_24px_70px_rgba(23,73,181,0.18)] sm:px-8 sm:py-8">
        <div aria-hidden="true" className="absolute -right-8 -top-24 -z-10 size-72 rounded-full border-[36px] border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-28 right-40 -z-10 size-52 rounded-full bg-[#F59E0B]/20 blur-2xl" />
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-100">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" />
              Live database overview
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              Your content, at a glance.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/85">
              Monitor every connected section and jump straight into the records you manage.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-white/15 text-amber-200">
              <Activity size={19} />
            </span>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-blue-100/75">
                Records tracked
              </p>
              <p className="text-xl font-semibold tabular-nums">
                {loading ? "—" : totalRecords.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="min-h-9 self-start rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold hover:bg-red-100 sm:self-auto"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <LoadingCards />
      ) : counts ? (
        <section
          aria-label="Database record counts"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {cards.map(({ key, title, href, icon: Icon }) => {
            const count = counts[key];
            return (
              <Link
                key={key}
                href={href}
                className="group relative isolate flex min-h-44 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_8px_24px_rgba(16,47,120,0.05)] transition duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_18px_42px_rgba(16,47,120,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-10 -top-12 -z-10 size-36 rounded-full bg-primary-light opacity-75 blur-2xl transition duration-300 group-hover:scale-125"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-primary/0 via-primary/80 to-secondary/0 opacity-70 transition-opacity group-hover:opacity-100"
                />
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <ArrowUpRight
                    size={17}
                    className="text-secondary/45 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </div>
                <p className="mt-5 text-3xl font-bold tracking-tight text-secondary-dark tabular-nums">
                  {count.toLocaleString()}
                </p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                  <span className="text-sm font-bold text-foreground">{title}</span>
                  <span className="text-[10px] font-semibold text-primary-dark">Open module</span>
                </div>
              </Link>
            );
          })}
        </section>
      ) : !error ? (
        <p role="status" className="rounded-2xl border border-border bg-surface px-5 py-8 text-center text-sm text-muted">
          Waiting for the administrator session…
        </p>
      ) : null}
    </div>
  );
}

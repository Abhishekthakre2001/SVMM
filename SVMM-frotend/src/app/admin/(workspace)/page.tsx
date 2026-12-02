import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Activity,
  BookOpenCheck,
  Building2,
  FileText,
  HeartPulse,
  Inbox,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { PageHeading } from "@/components/admin/common/page-heading";
import { MetricCard } from "@/components/admin/dashboard/metric-card";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
};

const metrics = [
  { label: "Website pages", value: "0", icon: FileText },
  { label: "Departments", value: "0", icon: Building2 },
  { label: "Doctors", value: "0", icon: Stethoscope },
  { label: "Treatments & services", value: "0", icon: HeartPulse },
  { label: "Open inquiries", value: "0", icon: Inbox },
  { label: "Research & education", value: "0", icon: BookOpenCheck },
];

const setupLinks = [
  {
    title: "Review website pages",
    description: "Manage page content and publication state.",
    href: "/admin/pages",
    icon: FileText,
  },
  {
    title: "Set up department listings",
    description: "Add organization-approved specialties.",
    href: "/admin/departments",
    icon: Building2,
  },
  {
    title: "Configure site navigation",
    description: "Organize public menus and nested links.",
    href: "/admin/menus",
    icon: Activity,
  },
];

export default function AdminDashboardPage() {
  return (
    <>
      <PageHeading
        eyebrow="Content management"
        title="Dashboard"
        description={`Manage public content for ${siteConfig.name}.`}
        action={
          <Link
            href="/admin/pages"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark"
          >
            Create a page <ArrowRight size={14} />
          </Link>
        }
      />

      <section
        aria-label="CMS statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Content setup
              </h2>
              <p className="mt-1 text-xs text-muted">
                Start by adding information approved by the institution.
              </p>
            </div>
            <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[10px] font-medium text-foreground">
              Not connected to a database
            </span>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {setupLinks.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary-light/35"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-primary-light text-primary">
                  <Icon size={17} />
                </span>
                <h3 className="mt-4 text-xs font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">
                  {description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-secondary">
                  Open module <ArrowRight size={12} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-muted">
              Changes made by authorized team members.
            </p>
          </div>
          <div className="mt-5 rounded-xl border border-dashed border-border bg-background px-4 py-8 text-center">
            <span className="mx-auto grid size-10 place-items-center rounded-xl bg-secondary/10 text-secondary">
              <UsersRound size={18} />
            </span>
            <p className="mt-3 text-xs font-medium text-foreground">
              No activity recorded
            </p>
            <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-muted">
              Activity history will appear when user access and CMS persistence
              are configured.
            </p>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-primary/20 bg-primary-light/50 p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-foreground">
          Before publishing
        </h2>
        <p className="mt-2 max-w-3xl text-xs leading-5 text-muted">
          Replace the placeholder identity and add verified contact details.
          Review all clinical and institutional content before publication.
          This demo does not authenticate users or persist records; never enter
          patient health information here.
        </p>
        <Link
          href="/admin/settings"
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary-dark hover:underline"
        >
          Review website settings <ArrowRight size={13} />
        </Link>
      </section>
    </>
  );
}

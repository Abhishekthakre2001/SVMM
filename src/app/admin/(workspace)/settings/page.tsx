import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/common/page-heading";
import { AdminFormField } from "@/components/admin/forms/form-field";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Website settings",
};

const fieldClassName =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none";

export default function AdminSettingsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Administration"
        title="Website settings"
        description="Review public identity and contact values configured for this starter."
      />
      <section className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        <div className="border-b border-border pb-5">
          <h2 className="text-sm font-semibold text-foreground">
            Organization information
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            These values come from environment configuration and are read-only
            here. A persistent settings editor will be added with the CMS
            modules.
          </p>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <AdminFormField id="organization-name" label="Organization name">
            <input
              id="organization-name"
              readOnly
              value={siteConfig.name}
              className={fieldClassName}
            />
          </AdminFormField>
          <AdminFormField id="site-url" label="Website URL">
            <input
              id="site-url"
              readOnly
              value={siteConfig.url}
              className={fieldClassName}
            />
          </AdminFormField>
          <AdminFormField id="contact-phone" label="General contact phone">
            <input
              id="contact-phone"
              readOnly
              value={siteConfig.phone || "Not configured"}
              className={fieldClassName}
            />
          </AdminFormField>
          <AdminFormField id="emergency-phone" label="Emergency contact">
            <input
              id="emergency-phone"
              readOnly
              value={siteConfig.emergencyPhone || "Not configured"}
              className={fieldClassName}
            />
          </AdminFormField>
          <AdminFormField id="contact-email" label="Contact email">
            <input
              id="contact-email"
              readOnly
              value={siteConfig.email || "Not configured"}
              className={fieldClassName}
            />
          </AdminFormField>
          <AdminFormField id="organization-address" label="Organization address">
            <input
              id="organization-address"
              readOnly
              value={siteConfig.address || "Not configured"}
              className={fieldClassName}
            />
          </AdminFormField>
        </div>
        <p className="mt-6 rounded-xl border border-primary/20 bg-primary-light/50 p-4 text-xs leading-5 text-foreground">
          Set these values in <code>.env.local</code> for local development.
          Do not add secrets to public environment variables.
        </p>
      </section>
    </>
  );
}

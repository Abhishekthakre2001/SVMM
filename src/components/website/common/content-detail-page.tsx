import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import type { PublicContentRecord } from "@/types/public-content";

export function ContentDetailPage({
  record,
  sectionTitle,
  sectionHref,
}: {
  record: PublicContentRecord;
  sectionTitle: string;
  sectionHref: string;
}) {
  return (
    <InnerPage
      eyebrow={sectionTitle}
      title={record.title}
      description={record.summary}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: sectionTitle, href: sectionHref },
        { label: record.title },
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="prose max-w-none">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-foreground">
              Information
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              {record.summary}
            </p>
            <p className="mt-4 text-xs leading-5 text-muted">
              Contact the institution to confirm current availability and
              details.
            </p>
          </div>
        </section>
        <aside className="h-fit rounded-2xl bg-primary-light/60 p-5">
          <p className="text-sm font-semibold text-foreground">
            Need more information?
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            Contact the institution with questions about this listing.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary-dark hover:underline"
          >
            Contact <ArrowRight size={14} />
          </Link>
        </aside>
      </div>
      <Link
        href={sectionHref}
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-secondary hover:underline"
      >
        <ArrowLeft size={15} /> Back to {sectionTitle.toLowerCase()}
      </Link>
    </InnerPage>
  );
}

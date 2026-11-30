import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DIRECTORY_PAGES, PUBLISHED_DIRECTORY_CONTENT } from "@/constants/public-content";
import { EmptyState } from "@/components/website/common/empty-state";
import { InnerPage } from "@/components/website/sections/inner-page";
import type { DirectoryKind } from "@/types/public-content";

export function DirectoryPage({ kind }: { kind: DirectoryKind }) {
  const config = DIRECTORY_PAGES[kind];
  const entries = PUBLISHED_DIRECTORY_CONTENT[kind];

  return (
    <InnerPage
      eyebrow={config.eyebrow}
      title={config.title}
      description={config.description}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: config.title },
      ]}
    >
      {entries.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <Link
              key={entry.slug}
              href={`${config.href}/${entry.slug}`}
              className="group rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/40 hover:bg-primary-light/30"
            >
              <h2 className="font-semibold text-foreground">{entry.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {entry.summary}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary">
                Learn more <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title={config.emptyTitle}
          description={config.emptyDescription}
        />
      )}
    </InnerPage>
  );
}

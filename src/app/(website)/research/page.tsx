import type { Metadata } from "next";
import { BookOpenCheck } from "lucide-react";
import { EmptyState } from "@/components/website/common/empty-state";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Research information and publications published by the institution.",
};

export default function ResearchPage() {
  return (
    <InnerPage
      eyebrow="Research"
      title="Research & publications"
      description="Find institution-published research information, publications, and clinical-trial resources."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Research" },
      ]}
    >
      <div className="mb-6 flex items-start gap-4 rounded-2xl border border-secondary/15 bg-secondary/5 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary/10 text-secondary">
          <BookOpenCheck size={19} />
        </span>
        <p className="text-sm leading-6 text-muted">
          Research and clinical-trial details should be reviewed and supplied
          by the institution before publication.
        </p>
      </div>
      <EmptyState
        title="No research items have been published"
        description="Approved research summaries and publications will appear here."
      />
    </InnerPage>
  );
}

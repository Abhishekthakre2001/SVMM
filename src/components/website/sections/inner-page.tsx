
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/website/common/breadcrumbs";
import type { BreadcrumbItem } from "@/types/public-content";

export function InnerPage({
  breadcrumbs,
  children,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  children: ReactNode;
}) {
  return (
    <article>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </div>
    </article>
  );
}

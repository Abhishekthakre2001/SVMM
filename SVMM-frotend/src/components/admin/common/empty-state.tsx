import { FolderOpen } from "lucide-react";

export function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-xl bg-primary-light text-primary">
        <FolderOpen size={19} />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-foreground">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-muted">
        {description}
      </p>
    </div>
  );
}

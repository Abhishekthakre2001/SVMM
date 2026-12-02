import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  positive = true,
}: {
  label: string;
  value: string;
  change?: string;
  icon: LucideIcon;
  positive?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-primary-light text-primary">
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-4 text-[30px] font-semibold tracking-[-0.055em] text-foreground">
        {value}
      </p>
      {change ? (
        <div className="mt-2 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
              positive ? "text-success" : "text-danger"
            }`}
          >
            {positive ? (
              <ArrowUpRight size={14} />
            ) : (
              <ArrowDownRight size={14} />
            )}
            {change}
          </span>
          <span className="text-xs text-muted">vs last month</span>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted">No CMS data connected</p>
      )}
    </article>
  );
}

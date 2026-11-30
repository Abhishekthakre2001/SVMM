import type { ReactNode } from "react";

export function AdminFormField({
  id,
  label,
  description,
  error,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-foreground"
      >
        {label}
      </label>
      {description && (
        <p className="mt-1 text-[11px] leading-5 text-muted">{description}</p>
      )}
      <div className="mt-2">{children}</div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

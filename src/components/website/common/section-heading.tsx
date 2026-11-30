import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  children,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-0.055em] text-foreground sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-7 text-muted">{description}</p>
      )}
      {children}
    </div>
  );
}

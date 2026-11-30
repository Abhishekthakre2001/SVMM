import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/utils/cx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "default" | "small";
};

const variants = {
  primary:
    "bg-primary text-white shadow-sm hover:bg-primary-dark focus-visible:ring-primary",
  secondary:
    "border border-border bg-surface text-foreground hover:bg-background focus-visible:ring-secondary",
  ghost:
    "bg-transparent text-muted hover:bg-background hover:text-foreground focus-visible:ring-secondary",
};

export function Button({
  className,
  variant = "primary",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        size === "small" ? "min-h-9 px-3 text-sm" : "min-h-11 px-5 text-sm",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

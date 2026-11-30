"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginFormSchema } from "@/lib/validations";
import type { LoginFormValues } from "@/types/forms";
import { Button } from "@/components/shared/button";
import { siteConfig } from "@/config/site";

const fieldClassName =
  "mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/15";

export function LoginForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
  });

  const onSubmit = handleSubmit(async () => setSubmitted(true));

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <div>
        <label
          htmlFor="admin-email"
          className="text-sm font-medium text-[#35463b]"
        >
          Email address
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "admin-email-error" : undefined}
          className={fieldClassName}
          {...register("email")}
        />
        {errors.email && (
          <p id="admin-email-error" className="mt-1.5 text-xs text-[#b34d3c]">
            {errors.email.message}
          </p>
        )}
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="admin-password"
            className="text-sm font-medium text-[#35463b]"
          >
            Password
          </label>
          <span className="text-xs text-[#8b978e]">Forgot password?</span>
        </div>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          placeholder="At least 8 characters"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "admin-password-error" : undefined
          }
          className={fieldClassName}
          {...register("password")}
        />
        {errors.password && (
          <p
            id="admin-password-error"
            className="mt-1.5 text-xs text-[#b34d3c]"
          >
            {errors.password.message}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full">
        Sign in
      </Button>
      {submitted && (
        <p
          role="status"
          className="rounded-xl border border-primary/20 bg-primary-light p-3 text-xs leading-5 text-foreground"
        >
          Credentials passed local validation. Authentication is not connected
          in this starter.
        </p>
      )}
      <p className="pt-1 text-center text-xs text-[#89948c]">
        Need the public site?{" "}
        <Link href="/" className="font-medium text-[#416149] hover:underline">
          Go to {siteConfig.name}
        </Link>
      </p>
    </form>
  );
}

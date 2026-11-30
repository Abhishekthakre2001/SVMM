"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { contactFormSchema } from "@/lib/validations";
import type { ContactFormValues } from "@/types/forms";
import { Button } from "@/components/shared/button";

const fieldClassName =
  "mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/15";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  const onSubmit = handleSubmit(async () => {
    setSubmitted(true);
  });

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-primary/20 bg-primary-light p-6 text-sm leading-6 text-foreground"
      >
        <p className="font-semibold">Your message passed validation.</p>
        <p className="mt-1 text-muted">
          This starter validates submissions in the browser only. Connect an
          approved service in the service layer before sending inquiries.
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <div>
        <label
          htmlFor="contact-name"
          className="text-sm font-medium text-[#314138]"
        >
          Your name
        </label>
        <input
          id="contact-name"
          autoComplete="name"
          placeholder="Your name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={fieldClassName}
          {...register("name")}
        />
        {errors.name && (
          <p id="contact-name-error" className="mt-1.5 text-xs text-[#b34d3c]">
            {errors.name.message}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor="contact-email"
          className="text-sm font-medium text-[#314138]"
        >
          Email address
        </label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={fieldClassName}
          {...register("email")}
        />
        {errors.email && (
          <p
            id="contact-email-error"
            className="mt-1.5 text-xs text-[#b34d3c]"
          >
            {errors.email.message}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor="contact-message"
          className="text-sm font-medium text-[#314138]"
        >
          What are you working on?
        </label>
        <textarea
          id="contact-message"
          rows={5}
          placeholder="How can we help?"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className={`${fieldClassName} resize-y`}
          {...register("message")}
        />
        {errors.message && (
          <p
            id="contact-message-error"
            className="mt-1.5 text-xs text-[#b34d3c]"
          >
            {errors.message.message}
          </p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        Send your note
      </Button>
      <p className="text-xs leading-5 text-[#89938b]">
        This form is a local example. Information is not sent to a server.
      </p>
    </form>
  );
}

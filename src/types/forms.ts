import type { z } from "zod";
import type { contactFormSchema, loginFormSchema } from "@/lib/validations";

export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;

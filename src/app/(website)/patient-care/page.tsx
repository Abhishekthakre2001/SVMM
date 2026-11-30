import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, UsersRound } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

export const metadata: Metadata = {
  title: "Patient care",
  description:
    "Find patient and visitor information published by the institution.",
};

const patientResources = [
  {
    title: "Plan your visit",
    description:
      "Review visitor guidance and confirm practical details with the institution.",
    href: "/patient-care/plan-your-visit",
    icon: ClipboardList,
  },
  {
    title: "Appointments",
    description:
      "Find appointment instructions and verified contact information.",
    href: "/patient-care/appointments",
    icon: CalendarDays,
  },
  {
    title: "Patient support",
    description:
      "Find published support resources for patients and caregivers.",
    href: "/patient-care/patient-support",
    icon: UsersRound,
  },
];

export default function PatientCarePage() {
  return (
    <InnerPage
      eyebrow="Patients & caregivers"
      title="Patient care information"
      description="Explore practical information published by the institution. Confirm current details directly with the care team."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Patient Care" },
      ]}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {patientResources.map(({ title, description, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/40 hover:bg-primary-light/30"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-primary-light text-primary">
              <Icon size={20} />
            </span>
            <h2 className="mt-4 font-semibold text-foreground">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-secondary">
              View information <ArrowRight size={14} />
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-primary/20 bg-primary-light/50 p-5 text-sm leading-6 text-foreground">
        This website provides general institutional information, not medical
        advice or emergency triage. For urgent situations, contact local
        emergency services.
      </div>
    </InnerPage>
  );
}

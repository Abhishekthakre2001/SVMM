import type { Metadata } from "next";
import { InnerPage } from "@/components/website/sections/inner-page";
import { FinancialReportsBrowser } from "@/components/website/financials/financial-reports-browser";

export const metadata: Metadata = {
  title: "Financial Reports",
  description: "Browse the institution's audit and annual reports.",
};

export default function FinancialsPage() {
  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Financials" },
      ]}
    >
      <section>
        <div className="mb-10">
          <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
            Reports & publications
          </span>
          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
            Financials
          </h1>
          <p className="mt-3 text-gray-600">
            Access the institution&apos;s published audit and annual reports.
          </p>
        </div>
        <FinancialReportsBrowser />
      </section>
    </InnerPage>
  );
}

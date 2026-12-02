"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import {
  FinancialReportApiError,
  getFinancialReportFileUrl,
  listAllFinancialReports,
  type FinancialReport,
} from "@/services/financial-reports-api";

export function FinancialReportsBrowser() {
  const [auditReports, setAuditReports] = useState<FinancialReport[]>([]);
  const [annualReports, setAnnualReports] = useState<FinancialReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      listAllFinancialReports("audit"),
      listAllFinancialReports("annual"),
    ])
      .then(([audit, annual]) => {
        if (!active) return;
        setAuditReports(audit);
        setAnnualReports(annual);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof FinancialReportApiError
            ? cause.message
            : "Unable to load financial reports.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sections = [
    { title: "Audit Reports", reports: auditReports },
    { title: "Annual Reports", reports: annualReports },
  ];

  if (loading) {
    return (
      <p role="status" className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center text-sm text-gray-500">
        Loading financial reports...
      </p>
    );
  }

  if (error) {
    return <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }

  return (
    <div className="space-y-12">
      {sections.map(({ title, reports }) => (
        <section key={title}>
          <h2 className="mb-5 font-[Fraunces] text-2xl font-bold text-[#101D5C]">{title}</h2>
          {reports.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reports.map((report) => (
                <article key={report.id} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#D9580A]/30 hover:shadow-md">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#101D5C]/5 text-[#101D5C]">
                      <FileText size={20} />
                    </span>
                    <h3 className="pt-1 font-semibold leading-6 text-[#101D5C]">{report.title}</h3>
                  </div>
                  <a
                    href={getFinancialReportFileUrl(report.file_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] hover:gap-3"
                  >
                    View report <ArrowUpRight size={16} />
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-8 text-sm text-gray-500">
              No {title.toLowerCase()} are currently available.
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

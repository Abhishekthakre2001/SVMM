"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import {
  Bulletin,
  ContentApiError,
  getContentFileUrl,
  listBulletins,
} from "@/services/news-events-api";

const pageSize = 12;

export function BulletinsBrowser() {
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const requestKey = String(page);
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    listBulletins({ page, limit: pageSize })
      .then(({ bulletins: result, meta }) => {
        if (!active) return;
        setBulletins(result);
        setTotalPages(meta.totalPages);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ContentApiError ? cause.message : "Unable to load bulletins.");
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [page, requestKey]);

  return (
    <section className="space-y-7">
      {loading ? (
        <div role="status" className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center text-sm text-gray-500">
          Loading bulletins...
        </div>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : bulletins.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bulletins.map((bulletin) => (
              <article key={bulletin.id} className="group rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#D9580A]/30 hover:shadow-lg">
                <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-[#101D5C]/5 text-[#101D5C] transition-colors group-hover:bg-[#D9580A] group-hover:text-white">
                  <FileText size={28} />
                </div>
                <h3 className="mb-2 font-[Fraunces] text-lg font-bold text-[#101D5C]">{bulletin.title}</h3>
                <p className="mb-5 line-clamp-4 whitespace-pre-line text-sm leading-6 text-gray-600">{bulletin.description}</p>
                <a
                  href={getContentFileUrl(bulletin.pdf_file_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] transition-all hover:gap-3"
                >
                  Read bulletin <ArrowUpRight size={17} />
                </a>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Bulletin pages" className="flex items-center justify-between border-t border-gray-200 pt-5">
              <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50">
                  <ChevronLeft size={14} /> Previous
                </button>
                <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold disabled:opacity-50">
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <FileText size={28} className="mx-auto text-gray-400" />
          <h3 className="mt-3 font-semibold text-[#101D5C]">No bulletins published yet</h3>
          <p className="mt-1 text-sm text-gray-500">Published bulletin PDFs will appear here.</p>
        </div>
      )}
    </section>
  );
}

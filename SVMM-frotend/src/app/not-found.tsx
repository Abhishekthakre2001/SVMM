
import Link from "next/link";
import { ArrowLeft, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F8FAFC] px-5 py-16">
      <div className="w-full max-w-2xl text-center">

        <div className="mx-auto mb-8 grid size-20 place-items-center rounded-2xl bg-[#FFF1E8] text-[#D9580A]">
          <SearchX size={40} strokeWidth={1.6} />
        </div>

        <h1 className="font-[Fraunces] text-8xl font-bold leading-none text-[#101D5C] md:text-9xl">
          404
        </h1>

        <span className="mt-6 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
          Page not found
        </span>

        <h2 className="mt-3 font-[Fraunces] text-2xl font-bold text-[#101D5C] md:text-3xl">
          Oops! We can't find that page.
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-gray-600">
          The page you are looking for may have been moved, deleted,
          or the link you followed might be incorrect.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#101D5C] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#D9580A]"
          >
            <Home size={17} />
            Back to Home
          </Link>

          <Link
            href="/news-events"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-[#101D5C] transition-all hover:border-[#D9580A] hover:text-[#D9580A]"
          >
            <ArrowLeft size={17} />
            Explore News & Events
          </Link>
        </div>

        <p className="mt-12 text-sm text-gray-500">
          Swami Vivekanand Medical Mission Hospital
        </p>

      </div>
    </main>
  );
}

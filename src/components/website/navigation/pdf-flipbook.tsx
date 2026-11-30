"use client";

import {
  Component,
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import HTMLFlipBook from "react-pageflip";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

type PdfFlipbookProps = {
  file: string;
  title: string;
  onClose: () => void;
};

type FlipBookApi = {
  pageFlip: () => {
    flipNext: () => void;
    flipPrev: () => void;
    getCurrentPageIndex: () => number;
    getOrientation: () => "landscape" | "portrait";
  };
};

type FlipPageProps = {
  number: number;
  children: ReactNode;
};

const FlipPage = forwardRef<HTMLDivElement, FlipPageProps>(
  ({ number, children }, ref) => (
    <div
      ref={ref}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-white"
    >
      {children}
      <span className="absolute bottom-2 right-3 text-xs text-[#626B87]">
        {number}
      </span>
    </div>
  ),
);
FlipPage.displayName = "FlipPage";

class PdfRenderBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <p role="alert" className="p-6 text-sm font-medium text-red-700">
          The PDF flipbook could not be rendered.
        </p>
      );
    }

    return this.props.children;
  }
}

export default function PdfFlipbook({
  file,
  title,
  onClose,
}: PdfFlipbookProps) {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const bookRef = useRef<FlipBookApi | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleFlip = useCallback(
    (event: {
      data: number | string;
      object: { getCurrentPageIndex: () => number };
    }) => {
      const eventPage = Number(event.data);
      const pageIndex = Number.isInteger(eventPage)
        ? eventPage
        : event.object.getCurrentPageIndex();
      if (Number.isInteger(pageIndex)) setCurrentPage(pageIndex);
    },
    [],
  );

  const turnPage = useCallback(
    (direction: "next" | "previous") => {
      const book = bookRef.current?.pageFlip();
      if (!book) return;

      const isLandscape = book.getOrientation() === "landscape";
      if (direction === "next") {
        book.flipNext();
        setCurrentPage((page) =>
          Math.min(page + (isLandscape && page > 0 ? 2 : 1), numPages - 1),
        );
      } else {
        book.flipPrev();
        setCurrentPage((page) =>
          Math.max(page - (isLandscape && page > 1 ? 2 : 1), 0),
        );
      }
    },
    [numPages],
  );

  const handleLoadSuccess = useCallback(
    ({ numPages: pageCount }: { numPages: number }) => {
      setNumPages(pageCount);
      setCurrentPage(0);
      setViewerError(null);
    },
    [],
  );

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#101D5C]/80 p-2 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-flipbook-title"
        className="flex max-h-[96dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#FFFCF8] shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[#F57C1F]/20 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h2
              id="pdf-flipbook-title"
              className="truncate text-base font-semibold text-[#101D5C] sm:text-lg"
            >
              {title}
            </h2>
            <p className="text-xs text-[#626B87]">
              {numPages > 0
                ? `Page ${Math.min(currentPage + 1, numPages)} of ${numPages}`
                : "Loading PDF pages…"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 0 || numPages === 0}
              onClick={() => turnPage("previous")}
              className="grid size-10 place-items-center rounded-full text-[#101D5C] hover:bg-[#FFEEDD] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= numPages - 1 || numPages === 0}
              onClick={() => turnPage("next")}
              className="grid size-10 place-items-center rounded-full text-[#101D5C] hover:bg-[#FFEEDD] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={20} />
            </button>
            <a
              href={file}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open original PDF in a new tab"
              className="grid size-10 place-items-center rounded-full text-[#101D5C] hover:bg-[#FFEEDD]"
            >
              <ExternalLink size={17} />
            </a>
            <button
              type="button"
              aria-label="Close flipbook"
              onClick={onClose}
              className="grid size-10 place-items-center rounded-full text-[#101D5C] hover:bg-[#FFEEDD]"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-2 sm:p-5">
          <Suspense
            fallback={
              <p role="status" className="p-8 text-sm text-[#4A5275]">
                Preparing the flipbook…
              </p>
            }
          >
            <PdfRenderBoundary key={file}>
              <Document
                file={file}
                onLoadSuccess={handleLoadSuccess}
                onLoadError={(error) => setViewerError(error.message)}
                loading={
                  <p role="status" className="p-8 text-sm text-[#4A5275]">
                    Loading PDF…
                  </p>
                }
                error={
                  <p role="alert" className="p-8 text-sm text-red-700">
                    The PDF could not be loaded.
                  </p>
                }
              >
                {numPages > 0 && (
                  <HTMLFlipBook
                    ref={bookRef}
                    className="mx-auto"
                    style={{}}
                    width={340}
                    height={470}
                    size="fixed"
                    minWidth={260}
                    maxWidth={340}
                    minHeight={350}
                    maxHeight={470}
                    drawShadow
                    flippingTime={650}
                    usePortrait
                    startPage={0}
                    startZIndex={0}
                    autoSize={false}
                    maxShadowOpacity={0.35}
                    showCover
                    mobileScrollSupport
                    clickEventForward
                    useMouseEvents
                    swipeDistance={30}
                    showPageCorners
                    disableFlipByClick={false}
                    onFlip={handleFlip}
                  >
                    {Array.from({ length: numPages }, (_, index) => {
                      const pageNumber = index + 1;
                      const shouldRender =
                        Math.abs(index - currentPage) <= 2;

                      return (
                        <FlipPage key={pageNumber} number={pageNumber}>
                          {shouldRender ? (
                            <Page
                              className="pdf-flip-page"
                              pageNumber={pageNumber}
                              width={340}
                              renderTextLayer={false}
                              renderAnnotationLayer={false}
                              loading={
                                <span className="text-xs text-[#626B87]">
                                  Loading page…
                                </span>
                              }
                              onRenderError={(error) =>
                                setViewerError(error.message)
                              }
                            />
                          ) : null}
                        </FlipPage>
                      );
                    })}
                  </HTMLFlipBook>
                )}
              </Document>
            </PdfRenderBoundary>
          </Suspense>
        </div>

        {viewerError && (
          <p role="alert" className="border-t border-red-200 px-4 py-2 text-sm text-red-700">
            PDF preview error: {viewerError}
          </p>
        )}
      </section>

      <style jsx global>{`
        .pdf-flip-page canvas {
          max-width: 100%;
        }
      `}</style>
    </div>,
    document.body,
  );
}

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FALLBACK_SPECS, estimatePageCount } from "@/lib/book-specs";
import { formatDate, truncate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookPreviewPage({
  searchParams,
}: {
  searchParams: { id?: string };
}) {
  const id = searchParams.id;
  if (!id) notFound();

  const project = await prisma.bookProject.findUnique({ where: { id } });
  if (!project) notFound();

  const dispatchIds: string[] = JSON.parse(project.dispatchIds || "[]");
  const dispatches = await prisma.dispatch.findMany({
    where: { id: { in: dispatchIds } },
    include: { photos: true },
    orderBy: { createdAt: "asc" },
  });

  const spec =
    FALLBACK_SPECS.find((s) => s.uid === project.bookSpecUid) ||
    FALLBACK_SPECS[0];
  const photoCount = dispatches.reduce((sum, d) => sum + d.photos.length, 0);
  const pageEstimate = estimatePageCount(dispatches.length);
  const inRange =
    pageEstimate >= spec.minPages && pageEstimate <= spec.maxPages;

  const dateRange =
    dispatches.length > 0
      ? `${formatDate(dispatches[0].createdAt)} – ${formatDate(
          dispatches[dispatches.length - 1].createdAt
        )}`
      : "";

  // Real Sweetbook-rendered artifacts (populated by the orchestrator).
  type RenderedPage = { pageNum: number; side?: string; imageUrl: string };
  const renderedPages: RenderedPage[] = (() => {
    try {
      return project.pageImages ? JSON.parse(project.pageImages) : [];
    } catch {
      return [];
    }
  })();
  const hasRealPreview = renderedPages.length > 0;

  return (
    <div className="paper-texture">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-10 pb-24">
        {/* Meta strip */}
        <div
          className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "100ms" }}
        >
          <Link
            href="/book"
            className="hover:text-brown-800 transition-colors inline-flex items-center gap-2"
          >
            <span>←</span>
            <span>Edit selection</span>
          </Link>
          <span className="hidden sm:inline">Volume I · Galley Proof</span>
          <span>¶ 04</span>
        </div>
        <div
          className="hairline mt-4 origin-left animate-draw-line"
          style={{ animationDelay: "250ms" }}
        />

        {/* Masthead */}
        <header className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7">
            <div
              className="flex items-center gap-3 mb-5 opacity-0 animate-fade-in"
              style={{ animationDelay: "350ms" }}
            >
              <div className="w-10 h-px bg-brown-400" />
              <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 04 · Galley proof
              </span>
            </div>
            <h1 className="font-display text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.98] tracking-[-0.015em] text-brown-900">
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up italic text-olive-700"
                  style={{ animationDelay: "450ms" }}
                >
                  {project.title}
                </span>
              </span>
            </h1>
            <p
              className="mt-6 max-w-md font-serif text-base sm:text-lg text-brown-600 leading-relaxed opacity-0 animate-fade-in"
              style={{ animationDelay: "750ms" }}
            >
              A first look at how your volume will read on paper. Approve it
              and Sweetbook will press the real thing.
            </p>
          </div>

          {/* Cover mockup — vintage book card */}
          <div
            className="lg:col-span-5 flex justify-center lg:justify-end opacity-0 animate-fade-in"
            style={{ animationDelay: "850ms" }}
          >
            <div className="relative w-[260px] sm:w-[300px] aspect-[3/4] bg-cream-50 border border-brown-300 shadow-[0_30px_60px_-15px_rgba(58,42,13,0.2)] flex flex-col items-center justify-center text-center overflow-hidden">
              {project.coverImage ? (
                // Stock thumbnail of the blessed Sweetbook template this
                // book was rendered against. The personalized cover with
                // the user's photos was created on Sweetbook's servers
                // (confirmed — the book exists in the /Books list), but
                // the sandbox API has no GET endpoint to retrieve the
                // rendered artifact. See lib/sweetbook-orchestrator.ts.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.coverImage}
                  alt={`${project.title} cover`}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="p-8">
                  {/* corner ornaments */}
                  <div className="absolute inset-3 border border-brown-300/50 pointer-events-none" />
                  <div className="text-[10px] uppercase tracking-[0.3em] text-brown-500 mb-6">
                    ✦ Dispatch ✦
                  </div>
                  <h2 className="font-display text-3xl italic text-brown-900 leading-tight">
                    {project.title}
                  </h2>
                  {dateRange && (
                    <div className="mt-8 text-[10px] uppercase tracking-[0.25em] text-brown-500">
                      {dateRange}
                    </div>
                  )}
                  <div className="mt-8 w-10 h-px bg-brown-400 mx-auto" />
                  <div className="mt-3 font-display text-xs italic text-brown-600">
                    Vol. I
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Spec hairline */}
        <div
          className="mt-12 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "1000ms" }}
        >
          <span>{spec.name}</span>
          <span className="hidden sm:inline">
            {dispatches.length} letters · {photoCount} photographs
          </span>
          {project.templateUid && (
            <span className="hidden md:inline truncate max-w-[14rem]">
              Template · {project.templateUid}
            </span>
          )}
          <span>≈ {pageEstimate} pages</span>
        </div>
        <div className="hairline mt-4" />

        {/* Contents */}
        <section className="mt-16 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-2">
            <div className="sticky top-24 text-[11px] uppercase tracking-[0.25em] text-olive-700">
              ¶ Table of contents
            </div>
          </div>
          <ol className="lg:col-span-10 divide-y divide-brown-200 border-y border-brown-200">
            {dispatches.map((d, i) => (
              <li
                key={d.id}
                className="flex items-baseline gap-4 py-4 opacity-0 animate-fade-in"
                style={{ animationDelay: `${1100 + i * 60}ms` }}
              >
                <span className="font-display text-brown-400 tabular-nums w-10">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-xl text-brown-900 flex-1">
                  {d.title}
                </span>
                <span className="hidden sm:inline flex-1 border-b border-dotted border-brown-300 mx-2 mb-1" />
                <span className="text-[10px] uppercase tracking-[0.25em] text-brown-500">
                  {formatDate(d.createdAt)}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Real Sweetbook galley — only when the orchestrator returned pages */}
        {hasRealPreview && (
          <section className="mt-20 grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-2">
              <div className="sticky top-24 text-[11px] uppercase tracking-[0.25em] text-olive-700">
                ¶ Galley · live
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-brown-500">
                Rendered by Sweetbook
              </p>
            </div>
            <div className="lg:col-span-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-1 gap-y-8">
                {renderedPages.map((p, i) => (
                  <div
                    key={`${p.pageNum}-${i}`}
                    className="opacity-0 animate-fade-in"
                    style={{ animationDelay: `${1200 + i * 40}ms` }}
                  >
                    <div className="relative aspect-[3/4] bg-cream-100 border border-brown-300 shadow-[0_8px_24px_-12px_rgba(58,42,13,0.25)] overflow-hidden">
                      {/* spine shadow on inside edge */}
                      <span
                        className={`absolute top-0 bottom-0 w-2 z-10 pointer-events-none ${
                          i % 2 === 0
                            ? "right-0 bg-gradient-to-l from-brown-900/15 to-transparent"
                            : "left-0 bg-gradient-to-r from-brown-900/15 to-transparent"
                        }`}
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.imageUrl}
                        alt={`Page ${p.pageNum}`}
                        className="absolute inset-0 w-full h-full object-contain bg-cream-50"
                      />
                    </div>
                    <div className="mt-2 text-[10px] uppercase tracking-[0.25em] text-brown-500 text-center tabular-nums">
                      Page {String(p.pageNum).padStart(2, "0")}
                      {p.side ? ` · ${p.side}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Mock page proofs — fallback when Sweetbook didn't return artifacts */}
        {!hasRealPreview && (
        <section className="mt-20 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-2">
            <div className="sticky top-24 text-[11px] uppercase tracking-[0.25em] text-olive-700">
              ¶ Page proofs
            </div>
          </div>
          <div className="lg:col-span-10 space-y-12">
            {dispatches.map((d, i) => (
              <article
                key={d.id}
                className="grid md:grid-cols-12 gap-6 pb-12 border-b border-brown-200 last:border-0 opacity-0 animate-fade-in"
                style={{ animationDelay: `${1300 + i * 80}ms` }}
              >
                <div className="md:col-span-1 font-display text-3xl text-brown-300 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="md:col-span-7">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mb-2 flex items-center gap-3">
                    {d.location && <span>{d.location}</span>}
                    {d.location && <span className="w-4 h-px bg-brown-300" />}
                    <span>{formatDate(d.createdAt)}</span>
                  </div>
                  <h4 className="font-display text-2xl sm:text-3xl text-brown-900 leading-[1.1] mb-4">
                    {d.title}
                  </h4>
                  <p className="font-serif text-brown-700 leading-relaxed">
                    {truncate(d.body, 320)}
                  </p>
                </div>
                <div className="md:col-span-4">
                  {d.photos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {d.photos.slice(0, 4).map((p) => (
                        <div
                          key={p.id}
                          className="relative aspect-square bg-cream-100 border border-brown-200 overflow-hidden"
                        >
                          <Image
                            src={p.filePath}
                            alt={p.fileName}
                            fill
                            sizes="200px"
                            className="object-cover grayscale-[10%]"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="aspect-[4/3] border border-dashed border-brown-300 flex items-center justify-center">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-brown-400">
                        Text only
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        )}

        {!inRange && (
          <div className="mt-12 border border-brown-300 bg-cream-100 p-5 text-sm text-brown-700">
            <span className="text-[10px] uppercase tracking-[0.25em] text-brown-500 block mb-1">
              ¶ Editor’s note
            </span>
            Page estimate ({pageEstimate}) is outside the {spec.name} range (
            {spec.minPages}–{spec.maxPages}). The final book may differ.
          </div>
        )}

        {/* Final actions */}
        <div className="mt-20">
          <div className="hairline" />
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <Link
              href="/book"
              className="group inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span className="text-xl">←</span>
              <span className="w-8 h-px bg-current transition-all group-hover:w-14" />
              <span>Edit selection</span>
            </Link>
            <Link
              href={`/book/order?id=${project.id}`}
              className="group inline-flex items-center gap-4 font-display text-2xl sm:text-3xl italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span>Send to press</span>
              <span className="w-12 h-px bg-current transition-all group-hover:w-20" />
              <span className="text-3xl">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

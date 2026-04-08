import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BookBuilder } from "@/components/book/book-builder";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const dispatches = await prisma.dispatch.findMany({
    include: { photos: true },
    orderBy: { createdAt: "asc" },
  });

  const totalPhotos = dispatches.reduce((n, d) => n + d.photos.length, 0);

  return (
    <div className="paper-texture">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-10 pb-24">
        {/* Meta strip */}
        <div
          className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "100ms" }}
        >
          <Link
            href="/dispatches"
            className="hover:text-brown-800 transition-colors inline-flex items-center gap-2"
          >
            <span>←</span>
            <span>Back to the archive</span>
          </Link>
          <span className="hidden sm:inline">Volume I · The Bindery</span>
          <span>¶ 03</span>
        </div>
        <div
          className="hairline mt-4 origin-left animate-draw-line"
          style={{ animationDelay: "250ms" }}
        />

        {/* Masthead */}
        <header className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <div
              className="flex items-center gap-3 mb-5 opacity-0 animate-fade-in"
              style={{ animationDelay: "350ms" }}
            >
              <div className="w-10 h-px bg-brown-400" />
              <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 03 · The bindery
              </span>
            </div>
            <h1 className="font-display text-[clamp(2.5rem,6.5vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-brown-900">
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up"
                  style={{ animationDelay: "400ms" }}
                >
                  Bind your
                </span>
              </span>
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up italic text-olive-700"
                  style={{ animationDelay: "550ms" }}
                >
                  letters into a book.
                </span>
              </span>
            </h1>
            <p
              className="mt-6 max-w-md font-serif text-base sm:text-lg text-brown-600 leading-relaxed opacity-0 animate-fade-in"
              style={{ animationDelay: "800ms" }}
            >
              Pick which dispatches belong in this volume, choose a format,
              and Sweetbook will print it on real paper.
            </p>
          </div>

          <div
            className="lg:col-span-4 lg:text-right opacity-0 animate-fade-in"
            style={{ animationDelay: "950ms" }}
          >
            <div className="text-[11px] uppercase tracking-[0.25em] text-brown-500">
              On file
            </div>
            <div className="mt-2 font-display text-5xl text-brown-900 tabular-nums">
              {String(dispatches.length).padStart(2, "0")}
              <span className="text-brown-300"> / </span>
              <span className="italic text-olive-700">{totalPhotos}</span>
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-[0.25em] text-brown-500">
              Letters · Photographs
            </div>
          </div>
        </header>

        {/* Stats hairline */}
        <div
          className="mt-12 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "1100ms" }}
        >
          <span>Step 01 — Compose</span>
          <span className="hidden sm:inline">Step 02 — Estimate</span>
          <span>Step 03 — Send to press</span>
        </div>
        <div className="hairline mt-4" />

        {/* Builder */}
        {dispatches.length === 0 ? (
          <div className="mt-20 text-center py-24 border border-dashed border-brown-300">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
              ¶ Nothing to bind
            </div>
            <h2 className="mt-4 font-display text-4xl italic text-brown-900">
              Write a letter first.
            </h2>
            <p className="mt-4 text-brown-600 max-w-sm mx-auto">
              You need at least one dispatch on file before you can press a book.
            </p>
            <div className="mt-10">
              <Link
                href="/dispatches/new"
                className="group inline-flex items-center gap-3 font-display text-xl italic text-brown-900 hover:text-olive-700 transition-colors"
              >
                <span>Write your first dispatch</span>
                <span className="w-10 h-px bg-current transition-all group-hover:w-16" />
                <span className="text-xl">→</span>
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="mt-12 opacity-0 animate-fade-in"
            style={{ animationDelay: "1200ms" }}
          >
            <BookBuilder
              dispatches={dispatches.map((d) => ({
                id: d.id,
                title: d.title,
                location: d.location,
                createdAt: d.createdAt.toISOString(),
                photoCount: d.photos.length,
              }))}
            />
          </div>
        )}
      </div>
    </div>
  );
}

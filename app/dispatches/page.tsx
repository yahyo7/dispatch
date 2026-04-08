import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDate(d: Date) {
  return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, "0")} · ${d.getFullYear()}`;
}

export default async function DispatchesPage() {
  const dispatches = await prisma.dispatch.findMany({
    include: { photos: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="paper-texture">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-10 pb-24">
        {/* Meta strip */}
        <div
          className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "100ms" }}
        >
          <span>Volume I</span>
          <span className="hidden sm:inline">The Archive</span>
          <span>Issue № 02</span>
        </div>
        <div
          className="hairline mt-4 origin-left animate-draw-line"
          style={{ animationDelay: "250ms" }}
        />

        {/* Masthead */}
        <div className="mt-10 sm:mt-14 grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <div
              className="flex items-center gap-3 mb-5 opacity-0 animate-fade-in"
              style={{ animationDelay: "350ms" }}
            >
              <div className="w-10 h-px bg-brown-400" />
              <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 02 · The dispatches
              </span>
            </div>
            <h1 className="font-display text-[clamp(2.5rem,6.5vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-brown-900">
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up"
                  style={{ animationDelay: "400ms" }}
                >
                  Letters,
                </span>
              </span>
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up italic text-olive-700"
                  style={{ animationDelay: "550ms" }}
                >
                  collected.
                </span>
              </span>
            </h1>
            <p
              className="mt-6 max-w-md font-serif text-base sm:text-lg text-brown-600 leading-relaxed opacity-0 animate-fade-in"
              style={{ animationDelay: "800ms" }}
            >
              An archive of moments — written slowly, kept in order, ready to
              be bound into a book whenever you decide.
            </p>
          </div>

          <div
            className="lg:col-span-4 flex lg:justify-end gap-6 opacity-0 animate-fade-in"
            style={{ animationDelay: "950ms" }}
          >
            {dispatches.length > 0 && (
              <Link
                href="/book"
                className="group inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
              >
                <span>Make a book</span>
                <span className="w-8 h-px bg-current transition-all group-hover:w-14" />
              </Link>
            )}
            <Link
              href="/dispatches/new"
              className="group inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span>Write new</span>
              <span className="text-xl">→</span>
            </Link>
          </div>
        </div>

        {/* Stats hairline */}
        <div
          className="mt-12 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "1100ms" }}
        >
          <span>
            {String(dispatches.length).padStart(3, "0")} entries on file
          </span>
          <span className="hidden sm:inline">Sorted — most recent first</span>
          <span>Printed by Sweetbook</span>
        </div>
        <div className="hairline mt-4" />

        {/* List */}
        {dispatches.length === 0 ? (
          <div className="mt-20 text-center py-24 border border-dashed border-brown-300">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
              ¶ Empty archive
            </div>
            <h2 className="mt-4 font-display text-4xl italic text-brown-900">
              No letters yet.
            </h2>
            <p className="mt-4 text-brown-600 max-w-sm mx-auto">
              Start with a moment you do not want to forget.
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
          <ul className="mt-2 divide-y divide-brown-200">
            {dispatches.map((d, idx) => {
              const created = new Date(d.createdAt);
              const cover = d.photos[0];
              return (
                <li
                  key={d.id}
                  className="opacity-0 animate-fade-in"
                  style={{ animationDelay: `${1200 + idx * 80}ms` }}
                >
                  <Link
                    href={`/dispatches/${d.id}`}
                    className="group grid grid-cols-12 gap-4 sm:gap-8 py-8 sm:py-10 items-center hover:bg-cream-100/60 transition-colors px-2 -mx-2"
                  >
                    {/* Number */}
                    <div className="col-span-2 sm:col-span-1 font-display text-2xl sm:text-3xl text-brown-400 tabular-nums">
                      №{String(dispatches.length - idx).padStart(3, "0")}
                    </div>

                    {/* Title + meta */}
                    <div className="col-span-10 sm:col-span-7">
                      <div className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mb-2 flex items-center gap-3">
                        <span>{formatDate(created)}</span>
                        {d.location && (
                          <>
                            <span className="w-4 h-px bg-brown-300" />
                            <span>{d.location}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-2xl sm:text-4xl text-brown-900 leading-[1.05] group-hover:italic group-hover:text-olive-700 transition-all">
                        {d.title}
                      </h2>
                      <p className="mt-3 text-brown-600 text-sm sm:text-base leading-relaxed line-clamp-2 max-w-2xl">
                        {d.body}
                      </p>
                    </div>

                    {/* Photo */}
                    <div className="hidden sm:block sm:col-span-3">
                      {cover ? (
                        <div className="relative aspect-[4/3] bg-cream-100 border border-brown-200 overflow-hidden">
                          <Image
                            src={cover.filePath}
                            alt={d.title}
                            fill
                            sizes="240px"
                            className="object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-700"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[4/3] border border-dashed border-brown-300 flex items-center justify-center">
                          <span className="text-[10px] uppercase tracking-[0.25em] text-brown-400">
                            No photo
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Arrow */}
                    <div className="hidden sm:flex sm:col-span-1 justify-end">
                      <span className="font-display text-2xl text-brown-400 group-hover:text-olive-700 group-hover:translate-x-1 transition-all">
                        →
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

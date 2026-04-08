import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { DispatchActions } from "./dispatch-actions";

export const dynamic = "force-dynamic";

export default async function DispatchPage({ params }: { params: { id: string } }) {
  const dispatch = await prisma.dispatch.findUnique({
    where: { id: params.id },
    include: { photos: true },
  });

  if (!dispatch) notFound();

  // Index this dispatch within the full archive for the № label
  const all = await prisma.dispatch.findMany({
    select: { id: true },
    orderBy: { createdAt: "desc" },
  });
  const idx = all.findIndex((d) => d.id === dispatch.id);
  const number = idx >= 0 ? all.length - idx : 1;

  const [cover, ...rest] = dispatch.photos;
  const wordCount = dispatch.body.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(wordCount / 220));

  return (
    <div className="paper-texture">
      <article className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-10 pb-24">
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
          <span className="hidden sm:inline">Volume I</span>
          <span>Dispatch №{String(number).padStart(3, "0")}</span>
        </div>
        <div
          className="hairline mt-4 origin-left animate-draw-line"
          style={{ animationDelay: "250ms" }}
        />

        {/* Masthead */}
        <header className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-2">
            <div
              className="sticky top-24 opacity-0 animate-fade-in"
              style={{ animationDelay: "350ms" }}
            >
              <div className="font-display text-5xl text-brown-300 leading-none tabular-nums">
                №{String(number).padStart(3, "0")}
              </div>
              <div className="mt-3 text-[11px] uppercase tracking-[0.25em] text-olive-700">
                ¶ Letter
              </div>
            </div>
          </div>

          <div className="lg:col-span-10">
            <div
              className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-brown-500 mb-6 opacity-0 animate-fade-in"
              style={{ animationDelay: "400ms" }}
            >
              <span>{formatDate(dispatch.createdAt)}</span>
              {dispatch.location && (
                <>
                  <span className="w-6 h-px bg-brown-400" />
                  <span>{dispatch.location}</span>
                </>
              )}
              <span className="w-6 h-px bg-brown-400" />
              <span>
                {wordCount} words · {minutes} min
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.98] tracking-[-0.015em] text-brown-900">
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up"
                  style={{ animationDelay: "500ms" }}
                >
                  {dispatch.title}
                </span>
              </span>
            </h1>
          </div>
        </header>

        {/* Hero photo */}
        {cover && (
          <div
            className="mt-12 relative w-full max-w-4xl mx-auto h-[42vh] max-h-[440px] bg-cream-100 border border-brown-200 overflow-hidden opacity-0 animate-fade-in"
            style={{ animationDelay: "750ms" }}
          >
            <Image
              src={cover.filePath}
              alt={dispatch.title}
              fill
              priority
              sizes="(max-width: 1400px) 100vw, 1400px"
              className="object-cover"
            />
          </div>
        )}

        {/* Body — letter column */}
        <div className="mt-16 grid lg:grid-cols-12 gap-8">
          <div className="hidden lg:block lg:col-span-2">
            <div
              className="sticky top-24 text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
              style={{ animationDelay: "900ms" }}
            >
              ¶ The letter
            </div>
          </div>

          <div
            className="lg:col-span-7 opacity-0 animate-fade-in"
            style={{ animationDelay: "1000ms" }}
          >
            <div className="font-serif text-lg sm:text-xl leading-[1.75] text-brown-800 whitespace-pre-wrap first-letter:font-display first-letter:text-7xl first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-olive-700">
              {dispatch.body}
            </div>

            {/* Sign-off */}
            <div className="mt-16 flex items-center gap-4">
              <div className="w-12 h-px bg-brown-400" />
              <span className="font-display italic text-2xl text-brown-700">
                fin.
              </span>
            </div>
          </div>

          {/* Side photos */}
          {rest.length > 0 && (
            <aside className="lg:col-span-3">
              <div
                className="sticky top-24 space-y-4 opacity-0 animate-fade-in"
                style={{ animationDelay: "1150ms" }}
              >
                <div className="text-[11px] uppercase tracking-[0.25em] text-brown-500">
                  ¶ Enclosed
                </div>
                {rest.map((p, i) => (
                  <div
                    key={p.id}
                    className="relative aspect-[4/5] bg-cream-50 p-2 pb-6 border border-brown-200 shadow-sm"
                    style={{
                      transform: `rotate(${i % 2 === 0 ? -1.2 : 1.4}deg)`,
                    }}
                  >
                    <div className="relative w-full h-full overflow-hidden">
                      <Image
                        src={p.filePath}
                        alt={p.fileName}
                        fill
                        sizes="240px"
                        className="object-cover grayscale-[10%]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>

        {/* Hairline + actions */}
        <div className="mt-24">
          <div className="hairline" />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <Link
              href="/dispatches"
              className="group inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span className="text-xl">←</span>
              <span className="w-8 h-px bg-current transition-all group-hover:w-14" />
              <span>Back to the archive</span>
            </Link>
            <DispatchActions id={dispatch.id} />
          </div>
        </div>
      </article>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { OrderFlow } from "@/components/book/order-flow";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  searchParams,
}: {
  searchParams: { id?: string };
}) {
  const id = searchParams.id;
  if (!id) notFound();
  const project = await prisma.bookProject.findUnique({ where: { id } });
  if (!project) notFound();

  return (
    <div className="paper-texture">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-10 pb-24">
        {/* Meta strip */}
        <div
          className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "100ms" }}
        >
          <Link
            href={`/book/preview?id=${project.id}`}
            className="hover:text-brown-800 transition-colors inline-flex items-center gap-2"
          >
            <span>←</span>
            <span>Back to galley proof</span>
          </Link>
          <span className="hidden sm:inline">Volume I · The Press</span>
          <span>¶ 05</span>
        </div>
        <div
          className="hairline mt-4 origin-left animate-draw-line"
          style={{ animationDelay: "250ms" }}
        />

        {/* Masthead */}
        <header className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <div
              className="flex items-center gap-3 mb-5 opacity-0 animate-fade-in"
              style={{ animationDelay: "350ms" }}
            >
              <div className="w-10 h-px bg-brown-400" />
              <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 05 · The press
              </span>
            </div>
            <h1 className="font-display text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.98] tracking-[-0.015em] text-brown-900">
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up"
                  style={{ animationDelay: "450ms" }}
                >
                  Send it
                </span>
              </span>
              <span className="reveal-mask">
                <span
                  className="block will-reveal animate-reveal-up italic text-olive-700"
                  style={{ animationDelay: "600ms" }}
                >
                  to press.
                </span>
              </span>
            </h1>
            <p
              className="mt-6 max-w-md font-serif text-base sm:text-lg text-brown-600 leading-relaxed opacity-0 animate-fade-in"
              style={{ animationDelay: "850ms" }}
            >
              Sweetbook will assemble{" "}
              <em className="italic text-olive-700">{project.title}</em>,
              estimate the cost, and bind it on real paper. Sandbox orders
              stop at <span className="uppercase tracking-wider">paid</span>.
            </p>
          </div>

          {/* Postmark stamp */}
          <div className="lg:col-span-4 hidden lg:flex justify-end">
            <div
              className="relative w-32 h-32 rounded-full border-[2.5px] border-brown-700 flex items-center justify-center text-center opacity-0 animate-stamp-in"
              style={{
                animationDelay: "1000ms",
                transform: "rotate(-8deg)",
                boxShadow: "inset 0 0 0 4px rgba(74, 54, 16, 0.08)",
              }}
            >
              <div>
                <div className="font-display text-[10px] uppercase tracking-[0.15em] text-brown-700 leading-tight">
                  Awaiting
                </div>
                <div className="font-display text-2xl italic text-brown-800 my-0.5">
                  Press
                </div>
                <div className="font-display text-[9px] uppercase tracking-[0.15em] text-brown-700">
                  ✦ {new Date().getFullYear()} ✦
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Steps hairline */}
        <div
          className="mt-12 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
          style={{ animationDelay: "1100ms" }}
        >
          <span>I — Assemble</span>
          <span className="hidden sm:inline">II — Estimate</span>
          <span className="hidden sm:inline">III — Address</span>
          <span>IV — Pay</span>
        </div>
        <div className="hairline mt-4" />

        {/* Order flow */}
        <div className="mt-12 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-2">
            <div
              className="sticky top-24 text-[11px] uppercase tracking-[0.25em] text-olive-700 opacity-0 animate-fade-in"
              style={{ animationDelay: "1200ms" }}
            >
              ¶ Dispatch slip
            </div>
            <div className="mt-3 font-display text-2xl italic text-brown-700 max-w-[10rem] leading-tight">
              {project.title}
            </div>
          </div>
          <div
            className="lg:col-span-10 opacity-0 animate-fade-in"
            style={{ animationDelay: "1300ms" }}
          >
            <OrderFlow
              bookProjectId={project.id}
              existingBookUid={project.sweetbookBookUid}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

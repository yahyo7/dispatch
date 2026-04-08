import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrdersIndexPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Pull associated projects in one query so we can show the book title
  // alongside each order without an N+1.
  const projectIds = Array.from(new Set(orders.map((o) => o.bookProjectId)));
  const projects = await prisma.bookProject.findMany({
    where: { id: { in: projectIds } },
  });
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return (
    <div className="paper-texture">
      <div className="max-w-[1100px] mx-auto px-6 sm:px-10 pt-10 pb-24">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500">
          <Link href="/" className="hover:text-brown-800 transition-colors">
            ← Home
          </Link>
          <span>¶ Ledger</span>
        </div>
        <div className="hairline mt-4" />

        <header className="mt-12 sm:mt-16">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-px bg-brown-400" />
            <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
              Orders ledger
            </span>
          </div>
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] leading-[1] tracking-[-0.015em] text-brown-900 italic">
            Every book you&apos;ve sent to press
          </h1>
          <p className="mt-5 max-w-md font-serif text-base text-brown-600 leading-relaxed">
            A running record of your dispatches turned into print. Click any
            row to see live status from Sweetbook.
          </p>
        </header>

        <div className="hairline mt-12" />

        {orders.length === 0 ? (
          <div className="mt-20 border border-dashed border-brown-300 py-16 text-center">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
              ¶ Ledger empty
            </div>
            <p className="mt-4 font-serif text-brown-700 max-w-sm mx-auto">
              You haven&apos;t sent a book to press yet. Pick your letters,
              choose a format, and the press will do the rest.
            </p>
            <Link
              href="/book"
              className="mt-8 inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span>Start a book</span>
              <span className="w-8 h-px bg-current" />
              <span>→</span>
            </Link>
          </div>
        ) : (
          <ol className="mt-10 divide-y divide-brown-200 border-y border-brown-200">
            {orders.map((o, i) => {
              const project = projectMap.get(o.bookProjectId);
              return (
                <li key={o.id}>
                  <Link
                    href={`/orders/${o.id}`}
                    className="grid grid-cols-12 items-baseline gap-4 py-5 px-2 -mx-2 hover:bg-cream-100/60 transition-colors"
                  >
                    <span className="col-span-1 font-display text-brown-300 tabular-nums text-lg">
                      {String(orders.length - i).padStart(2, "0")}
                    </span>
                    <div className="col-span-12 sm:col-span-5">
                      <div className="font-display text-xl text-brown-900 leading-tight">
                        {project?.title || "Untitled volume"}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mt-1">
                        {o.recipientName} · {o.address1}
                      </div>
                    </div>
                    <span className="hidden sm:inline col-span-2 text-[10px] uppercase tracking-[0.25em] text-brown-500">
                      {formatDate(o.createdAt)}
                    </span>
                    <span className="hidden sm:inline col-span-2 text-[10px] uppercase tracking-[0.25em] text-brown-500 tabular-nums">
                      {o.totalPrice != null
                        ? `₩${o.totalPrice.toLocaleString()}`
                        : "—"}
                    </span>
                    <span className="col-span-12 sm:col-span-2 text-right">
                      <span className="inline-block text-[9px] uppercase tracking-[0.2em] border border-olive-700 text-olive-700 px-2 py-1">
                        {o.status}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}

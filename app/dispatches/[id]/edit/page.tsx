import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DispatchForm } from "@/components/dispatches/dispatch-form";

export const dynamic = "force-dynamic";

export default async function EditDispatchPage({ params }: { params: { id: string } }) {
  const dispatch = await prisma.dispatch.findUnique({
    where: { id: params.id },
    include: { photos: true },
  });
  if (!dispatch) notFound();

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link href={`/dispatches/${dispatch.id}`} className="text-olive-700 hover:text-olive-900 text-sm">
        ← Back to dispatch
      </Link>
      <h1 className="font-serif text-4xl text-brown-900 mt-4 mb-8">Edit Dispatch</h1>
      <DispatchForm
        mode="edit"
        initial={{
          id: dispatch.id,
          title: dispatch.title,
          body: dispatch.body,
          location: dispatch.location,
          photos: dispatch.photos.map((p) => ({
            id: p.id,
            fileName: p.fileName,
            filePath: p.filePath,
          })),
        }}
      />
    </div>
  );
}

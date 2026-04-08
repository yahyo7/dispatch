import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { formatDate, truncate } from "@/lib/utils";

type Photo = { id: string; filePath: string; fileName: string };
type Dispatch = {
  id: string;
  title: string;
  body: string;
  location: string;
  createdAt: string | Date;
  photos: Photo[];
};

export function DispatchCard({ dispatch }: { dispatch: Dispatch }) {
  const cover = dispatch.photos[0];
  return (
    <Link href={`/dispatches/${dispatch.id}`}>
      <Card hover className="overflow-hidden h-full flex flex-col">
        {cover ? (
          <div className="relative w-full h-48 -mx-6 -mt-6 mb-4" style={{ width: "calc(100% + 3rem)" }}>
            <Image
              src={cover.filePath}
              alt={cover.fileName}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        ) : null}
        <div className="text-xs uppercase tracking-wide text-olive-700 mb-2">
          {dispatch.location} · {formatDate(dispatch.createdAt)}
        </div>
        <h3 className="font-serif text-xl text-brown-900 mb-2">{dispatch.title}</h3>
        <p className="text-brown-700 text-sm leading-relaxed flex-1">
          {truncate(dispatch.body, 160)}
        </p>
      </Card>
    </Link>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-6 py-32 text-center">
      <div className="text-xs uppercase tracking-[0.25em] text-olive-700 mb-6">
        Lost in transit
      </div>
      <h1 className="font-serif text-5xl text-brown-900 mb-4">404</h1>
      <p className="text-brown-600 mb-10">
        This dispatch never arrived. The page you are looking for is not here.
      </p>
      <Link href="/dispatches">
        <Button>Back to Dispatches</Button>
      </Link>
    </div>
  );
}

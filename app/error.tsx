"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-6 py-32 text-center">
      <h1 className="font-serif text-4xl text-brown-900 mb-4">
        Something went wrong
      </h1>
      <p className="text-brown-600 mb-2">
        We hit an unexpected error while loading this page.
      </p>
      <p className="text-xs text-brown-500 mb-10 font-mono">{error.message}</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}

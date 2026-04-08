import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-32 flex justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}

import Link from "next/link";
import { DispatchForm } from "@/components/dispatches/dispatch-form";

export default function NewDispatchPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link href="/dispatches" className="text-olive-700 hover:text-olive-900 text-sm">
        ← Back to dispatches
      </Link>
      <h1 className="font-serif text-4xl text-brown-900 mt-4 mb-2">New Dispatch</h1>
      <p className="text-brown-600 mb-8">Write like you are sitting at your kitchen table.</p>
      <DispatchForm mode="create" />
    </div>
  );
}

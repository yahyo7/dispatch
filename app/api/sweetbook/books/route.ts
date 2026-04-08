import { orchestrateBook } from "@/lib/sweetbook-orchestrator";
import { apiResponse, apiError } from "@/lib/utils";

export const maxDuration = 60;

// Legacy entry point — kept for backwards compatibility with the order page.
// Both this and /api/book-projects/[id]/render delegate to the same idempotent
// orchestrator, so calling either is safe and will not double-create a book.
export async function POST(req: Request) {
  try {
    const { bookProjectId } = await req.json();
    if (!bookProjectId) return apiError("bookProjectId required", 400);
    const result = await orchestrateBook(bookProjectId);
    return apiResponse(result);
  } catch (e) {
    console.error("[/api/sweetbook/books] FAILED:", e);
    return apiError((e as Error).message || "Unknown error");
  }
}

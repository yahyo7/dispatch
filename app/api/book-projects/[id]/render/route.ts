import { orchestrateBook } from "@/lib/sweetbook-orchestrator";
import { apiResponse, apiError } from "@/lib/utils";

export const maxDuration = 60;

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const result = await orchestrateBook(params.id);
    return apiResponse(result);
  } catch (e) {
    console.error("[/api/book-projects/:id/render] FAILED:", e);
    return apiError((e as Error).message || "Render failed", 500);
  }
}

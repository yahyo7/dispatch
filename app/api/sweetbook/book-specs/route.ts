import { sweetbookFetch } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const data = await sweetbookFetch("/book-specs");
    return apiResponse(data);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

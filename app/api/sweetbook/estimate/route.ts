import { sweetbook } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Expected shape: { bookUid, quantity, shipping: { postalCode, country } }
    const { bookUid, quantity = 1, shipping } = body;
    if (!bookUid) return apiError("bookUid required", 400);

    const data = await sweetbook.orders.estimate({
      items: [{ bookUid, quantity }],
      shipping,
    });
    return apiResponse(data);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

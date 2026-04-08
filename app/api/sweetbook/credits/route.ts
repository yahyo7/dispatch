import { sweetbook } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const data = await sweetbook.credits.getBalance();
    return apiResponse(data);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

export async function POST(req: Request) {
  try {
    const { amount, memo } = await req.json();
    if (!amount) return apiError("amount required", 400);
    const data = await sweetbook.credits.sandboxCharge(amount, memo || "Dispatch test charge");
    return apiResponse(data);
  } catch (e) {
    return apiError((e as Error).message);
  }
}
